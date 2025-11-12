import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import apiService from '@/services/api';
import theme from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function DashboardScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [user, setUser] = useState(null);

  const fetchDashboard = async (isRefreshing = false) => {
    try {
      if (!isRefreshing) setLoading(true);
      
      const [userData, data] = await Promise.all([
        apiService.getStoredUser(),
        apiService.getDashboard(),
      ]);
      
      setUser(userData);
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
      if (isRefreshing) setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard(true);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary.main} />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  const stats = dashboardData?.stats || {};

  return (
    <SafeAreaWrapper>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary.main}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'Security'}</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color={theme.colors.text.primary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Active Guests */}
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCard}
          >
            <View style={styles.statIconContainer}>
              <Ionicons name="people" size={24} color="#FFF" />
            </View>
            <Text style={styles.statValue}>{stats.activeGuests || 0}</Text>
            <Text style={styles.statLabel}>Active Guests</Text>
          </LinearGradient>

          {/* Currently Inside */}
          <LinearGradient
            colors={['#10B981', '#06B6D4']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCard}
          >
            <View style={styles.statIconContainer}>
              <Ionicons name="enter" size={24} color="#FFF" />
            </View>
            <Text style={styles.statValue}>{stats.currentlyInside || 0}</Text>
            <Text style={styles.statLabel}>Currently Inside</Text>
          </LinearGradient>

          {/* Today's Scans */}
          <LinearGradient
            colors={['#F59E0B', '#EF4444']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCard}
          >
            <View style={styles.statIconContainer}>
              <Ionicons name="qr-code" size={24} color="#FFF" />
            </View>
            <Text style={styles.statValue}>{stats.todayScans || 0}</Text>
            <Text style={styles.statLabel}>Today's Scans</Text>
          </LinearGradient>

          {/* Granted/Denied */}
          <View style={styles.statCard}>
            <View style={styles.grantedDeniedContainer}>
              <View style={styles.grantedDeniedRow}>
                <Ionicons name="checkmark-circle" size={20} color={theme.colors.success.main} />
                <Text style={styles.grantedDeniedValue}>{stats.todayGranted || 0}</Text>
              </View>
              <View style={styles.grantedDeniedRow}>
                <Ionicons name="close-circle" size={20} color={theme.colors.error.main} />
                <Text style={styles.grantedDeniedValue}>{stats.todayDenied || 0}</Text>
              </View>
            </View>
            <Text style={styles.statLabel}>Granted / Denied</Text>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {dashboardData?.recentActivity && dashboardData.recentActivity.length > 0 ? (
            <View style={styles.activityList}>
              {dashboardData.recentActivity.map((activity, index) => (
                <View key={activity.scanId || index} style={styles.activityCard}>
                  <View
                    style={[
                      styles.activityIconContainer,
                      {
                        backgroundColor: activity.accessGranted
                          ? theme.colors.success.background
                          : theme.colors.error.background,
                      },
                    ]}
                  >
                    <Ionicons
                      name={activity.accessGranted ? 'checkmark' : 'close'}
                      size={20}
                      color={
                        activity.accessGranted
                          ? theme.colors.success.main
                          : theme.colors.error.main
                      }
                    />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityGuestName} numberOfLines={1}>
                      {activity.guestName || 'Unknown Guest'}
                    </Text>
                    <Text style={styles.activityPatientName} numberOfLines={1}>
                      Visiting: {activity.patientName || 'N/A'}
                    </Text>
                  </View>
                  <Text style={styles.activityTime}>{formatTime(activity.scannedAt)}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color={theme.colors.text.tertiary} />
              <Text style={styles.emptyStateText}>No recent activity</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.layout.screenPadding,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.tertiary,
  },
  userName: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.error.main,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    padding: 16,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface.elevated,
    ...theme.shadows.md,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: theme.typography.fontSize['3xl'],
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  grantedDeniedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  grantedDeniedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  grantedDeniedValue: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  seeAllText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary.main,
    fontWeight: '600',
  },
  activityList: {
    gap: 12,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.surface.elevated,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.main,
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityGuestName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  activityPatientName: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.tertiary,
  },
  activityTime: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.tertiary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.tertiary,
  },
});