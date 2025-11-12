import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import apiService from '@/services/api';
import theme from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ScanResultScreen() {
  const params = useLocalSearchParams();
  const [processing, setProcessing] = useState(false);
  
  const verificationResult = params.verificationResult 
    ? JSON.parse(params.verificationResult) 
    : null;

  const isVerified = verificationResult?.verified || false;
  const guest = verificationResult?.guest;
  const patient = verificationResult?.patient;
  const location = verificationResult?.location;
  const isCurrentlyInside = verificationResult?.isCurrentlyInside || false;

  const handleGrantAccess = async (granted) => {
    setProcessing(true);
    try {
      const response = await apiService.grantAccess({
        guestId: guest?.id,
        accessGranted: granted,
        accessReason: granted ? verificationResult.accessReason : undefined,
        denialReason: granted ? undefined : verificationResult.denialReason,
      });

      if (response.success) {
        Alert.alert(
          'Success',
          response.message,
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to process access request');
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Verification Result</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Status Card */}
          <LinearGradient
            colors={
              isVerified
                ? theme.colors.gradients.success
                : theme.colors.gradients.danger
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statusCard}
          >
            <View style={styles.statusIconContainer}>
              <Ionicons
                name={isVerified ? 'checkmark-circle' : 'close-circle'}
                size={64}
                color="#FFF"
              />
            </View>
            <Text style={styles.statusTitle}>
              {isVerified ? 'Access Verified' : 'Access Denied'}
            </Text>
            <Text style={styles.statusMessage}>
              {isVerified
                ? isCurrentlyInside
                  ? 'Guest is currently inside. Ready for checkout.'
                  : 'Guest can proceed to entry.'
                : verificationResult?.denialReason || 'Access not permitted'}
            </Text>
          </LinearGradient>

          {/* Guest Information */}
          {guest && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Guest Information</Text>
              <View style={styles.infoCard}>
                <InfoRow icon="person" label="Name" value={guest.name} />
                <InfoRow icon="call" label="Phone" value={guest.phone} />
                <InfoRow
                  icon="heart"
                  label="Relationship"
                  value={guest.relationship}
                />
                <InfoRow
                  icon="briefcase"
                  label="Purpose"
                  value={guest.purpose || 'N/A'}
                />
                {guest.scanLimit && (
                  <InfoRow
                    icon="qr-code"
                    label="Scans"
                    value={`${guest.scansUsed} / ${guest.scanLimit}`}
                  />
                )}
              </View>
            </View>
          )}

          {/* Patient Information */}
          {patient && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Patient Information</Text>
              <View style={styles.infoCard}>
                <InfoRow icon="medical" label="Patient" value={patient.name} />
                <InfoRow icon="call" label="Contact" value={patient.mobile} />
              </View>
            </View>
          )}

          {/* Location Information */}
          {location && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location Details</Text>
              <View style={styles.infoCard}>
                <InfoRow
                  icon="business"
                  label="Wing"
                  value={`${location.wingName} (${location.wingCode})`}
                />
                <InfoRow
                  icon="bed"
                  label="Room"
                  value={`${location.roomNumber} - ${location.roomType}`}
                />
              </View>
            </View>
          )}

          {/* Validity Period */}
          {guest && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Validity Period</Text>
              <View style={styles.infoCard}>
                <InfoRow
                  icon="calendar"
                  label="Valid From"
                  value={formatDate(guest.validFrom)}
                />
                <InfoRow
                  icon="calendar"
                  label="Valid Until"
                  value={formatDate(guest.validUntil)}
                />
              </View>
            </View>
          )}

          {/* Visiting Hours */}
          {verificationResult?.visitingHours &&
            verificationResult.visitingHours.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Visiting Hours</Text>
                <View style={styles.infoCard}>
                  {verificationResult.visitingHours.map((hours, index) => (
                    <InfoRow
                      key={index}
                      icon="time"
                      label={hours.dayOfWeek || 'All Days'}
                      value={`${hours.startTime} - ${hours.endTime}`}
                    />
                  ))}
                </View>
              </View>
            )}
        </ScrollView>

        {/* Action Buttons */}
        {isVerified && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleGrantAccess(true)}
              disabled={processing}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={theme.colors.gradients.success}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.actionButtonGradient}
              >
                {processing ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={24} color="#FFF" />
                    <Text style={styles.actionButtonText}>
                      {isCurrentlyInside ? 'Check Out' : 'Grant Access'}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaWrapper>
  );
}

const InfoRow = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoLabelContainer}>
      <Ionicons name={icon} size={20} color={theme.colors.text.tertiary} />
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
    <Text style={styles.infoValue} numberOfLines={2}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.layout.screenPadding,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.main,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  scrollView: {
    flex: 1,
    padding: theme.layout.screenPadding,
  },
  statusCard: {
    padding: 32,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    marginBottom: 24,
    ...theme.shadows.lg,
  },
  statusIconContainer: {
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 8,
  },
  statusMessage: {
    fontSize: theme.typography.fontSize.base,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: theme.colors.surface.elevated,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.main,
    gap: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  infoLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.tertiary,
  },
  infoValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
    textAlign: 'right',
  },
  actionButtons: {
    padding: theme.layout.screenPadding,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.main,
  },
  actionButton: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  actionButtonText: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: '600',
    color: '#FFF',
  },
});