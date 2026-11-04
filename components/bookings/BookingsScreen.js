import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../constants/colors';
import { sampleBookings, sampleOrders } from '../../data/bookingsData';
import { useBookingStore } from '../../store/bookingStore';
import { useOrderStore } from '../../store/orderStore';

function getStepState(index, currentStatus) {
  if (index < currentStatus) return 'completed';
  if (index === currentStatus) return 'current';
  return 'pending';
}

export default function BookingsScreen() {
  const router = useRouter();
  const userOrders = useOrderStore((state) => state.orders);
  const userBookings = useBookingStore((state) => state.bookings);
  const cancelOrder = useOrderStore((state) => state.cancelOrder);
  const cancelBooking = useBookingStore((state) => state.cancelBooking);
  const cancelSampleRecord = useBookingStore(
    (state) => state.cancelSampleRecord,
  );
  const cancelledSampleIds = useBookingStore(
    (state) => state.cancelledSampleIds,
  );
  const [activeTab, setActiveTab] = useState('bookings');
  const [selectedId, setSelectedId] = useState(sampleBookings[0].id);

  const records =
    activeTab === 'bookings'
      ? [...userBookings, ...sampleBookings]
      : [...userOrders, ...sampleOrders];

  const selectedRecord = records.find((record) => record.id === selectedId);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'bookings') {
      setSelectedId(
        userBookings.length > 0
          ? userBookings[0].id
          : sampleBookings[0].id,
      );
    } else {
      setSelectedId(
        userOrders.length > 0 ? userOrders[0].id : sampleOrders[0].id,
      );
    }
  };

  const isCancelled = (record) =>
    Boolean(record.cancelled) || cancelledSampleIds.includes(record.id);

  const handleCancel = (record) => {
    Alert.alert(
      record.type === 'order' ? 'Cancel order?' : 'Cancel booking?',
      `Are you sure you want to cancel ${record.reference}? This cannot be undone.`,
      [
        { text: 'Keep it', style: 'cancel' },
        {
          text: 'Yes, cancel',
          style: 'destructive',
          onPress: () => {
            if (record.demo) {
              cancelSampleRecord(record.id);
              return;
            }

            if (record.type === 'order') {
              cancelOrder(record.id);
            } else {
              cancelBooking(record.id);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Bookings & Orders</Text>
          <Text style={styles.headerSubtitle}>
            Track pickups, tailoring visits and ready-made orders.
          </Text>

          <View style={styles.segmentControl}>
            <Pressable
              onPress={() => handleTabChange('bookings')}
              accessibilityRole="button"
              accessibilityLabel="Show bookings"
              style={({ pressed }) => [
                styles.segmentButton,
                activeTab === 'bookings' ? styles.segmentButtonActive : null,
                pressed ? styles.segmentButtonPressed : null,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeTab === 'bookings' ? styles.segmentTextActive : null,
                ]}
              >
                Bookings
              </Text>
            </Pressable>
            <Pressable
              onPress={() => handleTabChange('orders')}
              accessibilityRole="button"
              accessibilityLabel="Show orders"
              style={({ pressed }) => [
                styles.segmentButton,
                activeTab === 'orders' ? styles.segmentButtonActive : null,
                pressed ? styles.segmentButtonPressed : null,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeTab === 'orders' ? styles.segmentTextActive : null,
                ]}
              >
                Orders
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle-outline" size={19} color={colors.primary} />
            <Text style={styles.infoBannerText}>
              Sample records are marked as Demo. Status updates are simulated
              for this development phase.
            </Text>
          </View>

          <View style={styles.recordList}>
            {records.map((record) => {
              const isSelected = record.id === selectedId;
              const cancelled = isCancelled(record);
              const baseStatus =
                record.statuses[record.currentStatus] || record.statuses[0];
              const currentStatus = cancelled ? 'Cancelled' : baseStatus;
              const canCancel = !cancelled && baseStatus !== 'Delivered';

              return (
                <View key={record.id} style={styles.recordCard}>
                  <Pressable
                    onPress={() =>
                      setSelectedId(isSelected ? null : record.id)
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Toggle details for ${record.reference}`}
                    style={({ pressed }) => [
                      styles.recordPressable,
                      pressed ? styles.recordPressed : null,
                    ]}
                  >
                    <View style={styles.recordTopRow}>
                      <View style={styles.referenceWrap}>
                        <Text style={styles.referenceLabel}>Reference</Text>
                        <Text style={styles.referenceValue}>{record.reference}</Text>
                      </View>

                      {record.demo ? (
                        <View style={styles.demoBadge}>
                          <Text style={styles.demoBadgeText}>Demo</Text>
                        </View>
                      ) : (
                        <View style={styles.newBadge}>
                          <Text style={styles.newBadgeText}>New</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.recordTitleRow}>
                      <View style={styles.recordCopy}>
                        <Text style={styles.recordTitle}>{record.title}</Text>
                        <Text style={styles.recordService}>{record.service}</Text>
                      </View>
                      <Ionicons
                        name={isSelected ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={colors.textMuted}
                      />
                    </View>

                    <View style={styles.statusRow}>
                      <View
                        style={[
                          styles.statusDot,
                          cancelled ? styles.statusDotCancelled : null,
                        ]}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          cancelled ? styles.statusTextCancelled : null,
                        ]}
                      >
                        {currentStatus}
                      </Text>
                    </View>

                    <View style={styles.metaGrid}>
                      <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>Booked</Text>
                        <Text style={styles.metaValue}>{record.bookingDate}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>Scheduled</Text>
                        <Text style={styles.metaValue}>{record.scheduledDate}</Text>
                      </View>
                    </View>

                    <View style={styles.addressRow}>
                      <Ionicons name="location-outline" size={15} color={colors.gold} />
                      <Text style={styles.addressText} numberOfLines={2}>
                        {record.address}
                      </Text>
                    </View>
                  </Pressable>

                  {isSelected && selectedRecord ? (
                    cancelled ? (
                      <View style={styles.cancelledBanner}>
                        <Ionicons
                          name="close-circle"
                          size={17}
                          color={colors.error}
                        />
                        <Text style={styles.cancelledBannerText}>
                          Cancelled
                          {record.cancelledAt
                            ? ` · ${record.cancelledAt}`
                            : ''}
                        </Text>
                      </View>
                    ) : (
                    <View style={styles.timelineSection}>
                      <Text style={styles.timelineTitle}>Status history</Text>

                      <View style={styles.timeline}>
                        {record.statuses.map((status, index) => {
                          const stepState = getStepState(
                            index,
                            record.currentStatus,
                          );
                          const timestamp = record.timestamps[index];

                          return (
                            <View key={status} style={styles.timelineRow}>
                              <View style={styles.timelineMarkerColumn}>
                                <View
                                  style={[
                                    styles.timelineDot,
                                    stepState === 'completed'
                                      ? styles.timelineDotCompleted
                                      : null,
                                    stepState === 'current'
                                      ? styles.timelineDotCurrent
                                      : null,
                                  ]}
                                >
                                  {stepState === 'completed' ? (
                                    <Ionicons
                                      name="checkmark"
                                      size={11}
                                      color={colors.surface}
                                    />
                                  ) : null}
                                </View>
                                {index < record.statuses.length - 1 ? (
                                  <View
                                    style={[
                                      styles.timelineLine,
                                      index < record.currentStatus
                                        ? styles.timelineLineCompleted
                                        : null,
                                    ]}
                                  />
                                ) : null}
                              </View>

                              <View style={styles.timelineContent}>
                                <Text
                                  style={[
                                    styles.timelineStatus,
                                    stepState === 'pending'
                                      ? styles.timelineStatusPending
                                      : null,
                                    stepState === 'current'
                                      ? styles.timelineStatusCurrent
                                      : null,
                                  ]}
                                >
                                  {status}
                                </Text>

                                {stepState === 'completed' && timestamp ? (
                                  <Text style={styles.timelineTimestamp}>
                                    {timestamp}
                                  </Text>
                                ) : null}

                                {stepState === 'current' ? (
                                  <Text style={styles.timelineCurrentLabel}>
                                    Current status
                                  </Text>
                                ) : null}

                                {stepState === 'pending' ? (
                                  <Text style={styles.timelinePendingLabel}>
                                    Pending
                                  </Text>
                                ) : null}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                    )
                  ) : null}

                  {canCancel ? (
                    <View style={styles.cancelRow}>
                      <Pressable
                        onPress={() => handleCancel(record)}
                        accessibilityRole="button"
                        accessibilityLabel={`Cancel ${record.reference}`}
                        style={({ pressed }) => [
                          styles.cancelButton,
                          pressed ? styles.cancelButtonPressed : null,
                        ]}
                      >
                        <Ionicons
                          name="close-circle-outline"
                          size={16}
                          color={colors.error}
                        />
                        <Text style={styles.cancelButtonText}>
                          {record.type === 'order'
                            ? 'Cancel order'
                            : 'Cancel booking'}
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>

          <Pressable
            onPress={() => router.push('/home')}
            accessibilityRole="button"
            accessibilityLabel="Return to home"
            style={({ pressed }) => [
              styles.homeButton,
              pressed ? styles.homeButtonPressed : null,
            ]}
          >
            <Text style={styles.homeButtonText}>Back to home</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.goldLight} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: 34,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTitle: {
    color: colors.surface,
    fontSize: 26,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    marginTop: 7,
    color: '#C6D4D8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 19,
  },
  segmentControl: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.primaryMuted,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 11,
  },
  segmentButtonActive: {
    backgroundColor: colors.surface,
  },
  segmentButtonPressed: {
    opacity: 0.8,
  },
  segmentText: {
    color: '#C6D4D8',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  segmentTextActive: {
    color: colors.primary,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 13,
    borderRadius: 15,
    backgroundColor: '#EEF3F4',
  },
  infoBannerText: {
    flex: 1,
    color: colors.primaryMuted,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 17,
  },
  recordList: {
    gap: 14,
    marginTop: 16,
  },
  recordCard: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECE5D8',
    overflow: 'hidden',
  },
  recordPressable: {
    padding: 15,
  },
  recordPressed: {
    backgroundColor: '#FCFBF8',
  },
  recordTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  referenceWrap: {
    flex: 1,
  },
  referenceLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  referenceValue: {
    marginTop: 4,
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.8,
  },
  demoBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#FCF6E7',
    borderWidth: 1,
    borderColor: '#EED9A7',
  },
  demoBadgeText: {
    color: '#8B681D',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  newBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.successSurface,
  },
  newBadgeText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  recordTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 15,
  },
  recordCopy: {
    flex: 1,
  },
  recordTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  recordService: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: '#EEF3F4',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  statusText: {
    color: colors.primaryMuted,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  statusDotCancelled: {
    backgroundColor: colors.error,
  },
  statusTextCancelled: {
    color: colors.error,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 13,
  },
  metaItem: {
    flex: 1,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  metaLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  metaValue: {
    marginTop: 4,
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginTop: 13,
  },
  addressText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  timelineSection: {
    paddingHorizontal: 15,
    paddingBottom: 16,
    paddingTop: 2,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
  },
  timelineTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    marginTop: 14,
    marginBottom: 14,
  },
  timeline: {
    paddingLeft: 2,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineMarkerColumn: {
    width: 24,
    alignItems: 'center',
  },
  timelineDot: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#E7ECEC',
    borderWidth: 2,
    borderColor: '#E7ECEC',
  },
  timelineDotCompleted: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  timelineDotCurrent: {
    backgroundColor: colors.surface,
    borderColor: colors.gold,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 28,
    backgroundColor: '#E7ECEC',
  },
  timelineLineCompleted: {
    backgroundColor: colors.success,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 16,
  },
  timelineStatus: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
    lineHeight: 17,
  },
  timelineStatusPending: {
    color: colors.textMuted,
    fontWeight: '600',
    fontFamily: 'Outfit_600SemiBold',
  },
  timelineStatusCurrent: {
    color: '#9A721F',
  },
  timelineTimestamp: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  timelineCurrentLabel: {
    marginTop: 4,
    color: '#9A721F',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  timelinePendingLabel: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  cancelRow: {
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.error,
    backgroundColor: colors.errorSurface,
  },
  cancelButtonPressed: {
    opacity: 0.75,
  },
  cancelButtonText: {
    color: colors.error,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  cancelledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 15,
    marginBottom: 15,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.errorSurface,
  },
  cancelledBannerText: {
    color: colors.error,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  homeButton: {
    height: 50,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  homeButtonPressed: {
    backgroundColor: colors.primaryMuted,
  },
  homeButtonText: {
    color: colors.goldLight,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
});
