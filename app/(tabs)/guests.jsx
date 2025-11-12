import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import apiService from '@/services/api';
import theme from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function GuestsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [guests, setGuests] = useState([]);
  const [filteredGuests, setFilteredGuests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchGuests = async (isRefreshing = false) => {
    try {
      if (!isRefreshing) setLoading(true);
      
      const response = await apiService.getActiveGuests();
      
      if (response.success) {
        setGuests(response.guests || []);
        setFilteredGuests(response.guests || []);
      }
    } catch (error) {
      console.error('Error fetching guests:', error);
    } finally {
      setLoading(false);
      if (isRefreshing) setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchGuests();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchGuests(true);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredGuests(guests);
      return;
    }

    const filtered = guests.filter(
      (guest) =>
        guest.guestName?.toLowerCase().includes(query.toLowerCase()) ||
        guest.patientName?.toLowerCase().includes(query.toLowerCase()) ||
        guest.guestPhone?.includes(query)
    );
    setFilteredGuests(filtered);
  };

  const calculateTimeSpent = (entryTime) => {
    if (!entryTime) return 'N/A';
    
    const now = new Date();
    const entry = new Date(entryTime);
    const diffMs = now - entry;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderGuestCard = ({ item }) => {
    const timeSpent = item.isCurrentlyInside
      ? calculateTimeSpent(item.lastEntryTime)
      : null;

    return (
      <TouchableOpacity activeOpacity={0.7}>
        <View style={styles.guestCard}>
          {/* Guest Status Indicator */}
          <View
            style={[
              styles.statusIndicator,
              {
                backgroundColor: item.isCurrentlyInside
                  ? theme.colors.success.main
                  : item.canEnter
                  ? theme.colors.info.main
                  : theme.colors.text.tertiary,
              },
            ]}
          />

          {/* Guest Info */}
          <View style={styles.guestContent}>
            <View style={styles.guestHeader}>
              <View style={styles.guestInfo}>
                <Text style={styles.guestName} numberOfLines={1}>
                  {item.guestName}
                </Text>
                <View style={styles.guestMeta}>
                  <Ionicons
                    name="person-outline"
                    size={14}
                    color={theme.colors.text.tertiary}
                  />
                  <Text style={styles.guestMetaText} numberOfLines={1}>
                    {item.relationshipToPatient}
                  </Text>
                </View>
              </View>

              {/* Status Badge */}
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: item.isCurrentlyInside
                      ? theme.colors.success.background
                      : theme.colors.info.background,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    {
                      color: item.isCurrentlyInside
                        ? theme.colors.success.main
                        : theme.colors.info.main,
                    },
                  ]}
                >
                  {item.isCurrentlyInside ? 'Inside' : 'Active'}
                </Text>
              </View>
            </View>

            {/* Patient Info */}
            <View style={styles.patientInfo}>
              <Ionicons
                name="medical"
                size={16}
                color={theme.colors.accent.cyan}
              />
              <Text style={styles.patientText} numberOfLines={1}>
                Visiting: {item.patientName}
              </Text>
            </View>

            {/* Location */}
            <View style={styles.locationInfo}>
              <Ionicons
                name="location"
                size={16}
                color={theme.colors.accent.pink}
              />
              <Text style={styles.locationText} numberOfLines={1}>
                {item.wingName} • Room {item.roomNumber}
              </Text>
            </View>

            {/* Time Info */}
            {item.isCurrentlyInside && timeSpent && (
              <View style={styles.timeInfo}>
                <LinearGradient
                  colors={['rgba(16, 185, 129, 0.1)', 'rgba(6, 182, 212, 0.1)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.timeCard}
                >
                  <Ionicons
                    name="time"
                    size={16}
                    color={theme.colors.success.main}
                  />
                  <Text style={styles.timeText}>Time Inside: {timeSpent}</Text>
                  <Text style={styles.entryTimeText}>
                    • Entered at {formatTime(item.lastEntryTime)}
                  </Text>
                </LinearGradient>
              </View>
            )}

            {/* QR Usage */}
            {item.qrScanLimit && (
              <View style={styles.qrUsage}>
                <View style={styles.qrUsageBar}>
                  <View
                    style={[
                      styles.qrUsageFill,
                      {
                        width: `${(item.qrScansUsed / item.qrScanLimit) * 100}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.qrUsageText}>
                  QR Scans: {item.qrScansUsed} / {item.qrScanLimit}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="people-outline"
        size={64}
        color={theme.colors.text.tertiary}
      />
      <Text style={styles.emptyStateTitle}>No Active Guests</Text>
      <Text style={styles.emptyStateText}>
        {searchQuery
          ? 'No guests match your search'
          : 'There are no active guests at the moment'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary.main} />
          <Text style={styles.loadingText}>Loading guests...</Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Active Guests</Text>
          <Text style={styles.headerSubtitle}>
            {filteredGuests.length} guest{filteredGuests.length !== 1 ? 's' : ''}{' '}
            {searchQuery && 'found'}
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons
              name="search"
              size={20}
              color={theme.colors.text.tertiary}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, patient, or phone..."
              placeholderTextColor={theme.colors.text.tertiary}
              value={searchQuery}
              onChangeText={handleSearch}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => handleSearch('')}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={theme.colors.text.tertiary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Guest List */}
        <FlatList
          data={filteredGuests}
          renderItem={renderGuestCard}
          keyExtractor={(item) => item.guestId.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary.main}
            />
          }
          ListEmptyComponent={renderEmpty}
        />
      </View>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.secondary,
  },
  header: {
    padding: theme.layout.screenPadding,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.tertiary,
  },
  searchContainer: {
    paddingHorizontal: theme.layout.screenPadding,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface.elevated,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 16,
    height: 48,
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.main,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.primary,
  },
  listContent: {
    padding: theme.layout.screenPadding,
    paddingTop: 0,
  },
  guestCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface.elevated,
    borderRadius: theme.borderRadius.lg,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border.main,
  },
  statusIndicator: {
    width: 4,
  },
  guestContent: {
    flex: 1,
    padding: 16,
  },
  guestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  guestInfo: {
    flex: 1,
  },
  guestName: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  guestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  guestMetaText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.tertiary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.full,
  },
  statusBadgeText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: '600',
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  patientText: {
    flex: 1,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.secondary,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  locationText: {
    flex: 1,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.secondary,
  },
  timeInfo: {
    marginBottom: 12,
  },
  timeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: theme.borderRadius.md,
    gap: 8,
  },
  timeText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: '600',
    color: theme.colors.success.main,
  },
  entryTimeText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.text.tertiary,
  },
  qrUsage: {
    gap: 8,
  },
  qrUsageBar: {
    height: 4,
    backgroundColor: theme.colors.surface.main,
    borderRadius: 2,
    overflow: 'hidden',
  },
  qrUsageFill: {
    height: '100%',
    backgroundColor: theme.colors.primary.main,
  },
  qrUsageText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.text.tertiary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyStateTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
  },
});