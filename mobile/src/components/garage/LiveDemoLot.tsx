import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme';
import { useDemo } from '../../demo';
import { useParking } from '../../store';
import { Button, IconButton } from '../ui';
import { Card, SectionHeader } from '../kit';

type Props = { onBack: () => void };

function statusColor(status: string) {
  if (status === 'available') return colors.available;
  if (status === 'occupied') return colors.occupied;
  if (status === 'reserved') return colors.reserved;
  return colors.amber;
}

function statusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/** A deliberately simple four-space screen for the live school demonstration. */
export function LiveDemoLot({ onBack }: Props) {
  const { feed, connected, loading, refresh, stale } = useParking();
  const { student, reservations, createReservation, cancelReservation } = useDemo();
  const spaces = useMemo(
    () => [...(feed.spaces ?? [])].sort((a, b) => a.spot_id.localeCompare(b.spot_id)),
    [feed.spaces],
  );
  const counts = spaces.reduce((result, space) => {
    result[space.status] = (result[space.status] ?? 0) + 1;
    return result;
  }, {} as Record<string, number>);
  const live = connected && !stale;

  function reservationFor(spaceId: string) {
    return reservations.find(item => item.garageId === 'camera_1'
      && item.spotId === `camera_1-1-A${spaceId.slice(1)}`
      && item.status !== 'cancelled' && item.status !== 'completed');
  }

  async function reserve(spaceId: string) {
    const result = await createReservation({
      garageId: 'camera_1',
      spotId: `camera_1-1-A${spaceId.slice(1)}`,
      // Start one minute from now so the presenter can demonstrate Cancel.
      start: new Date(Date.now() + 60 * 1000).toISOString(),
      end: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      plate: student.vehicles[0]?.plate ?? '8ABC123',
      fee: 0,
    });
    if (!result.ok) console.warn(result.reason);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <IconButton name="arrow-left" label="Go back" onPress={onBack} />
        <View style={styles.titleBlock}>
          <Text style={styles.title}>SpartanSpot Demo Lot</Text>
          <Text style={styles.subtitle}>LIVE CAMERA DEMO · A1–A4</Text>
        </View>
      </View>

      <Card style={styles.connection}>
        <View style={[styles.dot, { backgroundColor: live ? colors.available : colors.amber }]} />
        <View style={styles.flex}>
          <Text style={styles.connectionTitle}>{live ? 'Camera connected' : 'Waiting for camera'}</Text>
          <Text style={styles.connectionText}>{live ? 'Statuses come from the real parking model.' : 'Start the Python camera and refresh this screen.'}</Text>
        </View>
      </Card>

      <SectionHeader title="Parking spaces" />
      <View style={styles.grid}>
        {spaces.map(space => {
          const reservation = reservationFor(space.spot_id);
          // A local reservation changes the display to reserved, but a live
          // occupied/disconnected camera status still takes priority.
          const displayStatus = space.status === 'available' && reservation ? 'reserved' : space.status;
          return (
          <Card key={space.spot_id} style={[styles.space, { borderColor: statusColor(displayStatus) }]}>
            <Text style={styles.spotId}>{space.spot_id}</Text>
            <Text style={[styles.status, { color: statusColor(displayStatus) }]}>{statusLabel(displayStatus)}</Text>
            {displayStatus === 'available' ? (
              <Button title="Reserve" onPress={() => { void reserve(space.spot_id); }} />
            ) : reservation ? (
              <Button title="Cancel" secondary onPress={() => { void cancelReservation(reservation.id); }} />
            ) : null}
          </Card>
          );
        })}
      </View>

      <Card style={styles.summary}>
        <Text style={styles.summaryTitle}>Current summary</Text>
        <Text style={styles.summaryText}>
          Available: {counts.available ?? 0} · Occupied: {counts.occupied ?? 0} · Reserved: {counts.reserved ?? 0} · Disconnected: {counts.disconnected ?? 0}
        </Text>
      </Card>

      <Button title={loading ? 'Refreshing…' : 'Refresh camera status'} icon="refresh-cw" onPress={() => void refresh()} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 22, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titleBlock: { flex: 1 },
  title: { fontSize: 23, fontWeight: '700', color: colors.ink },
  subtitle: { marginTop: 4, fontSize: 10, fontWeight: '700', letterSpacing: 1, color: colors.primary },
  connection: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  flex: { flex: 1 },
  connectionTitle: { fontSize: 15, fontWeight: '700', color: colors.ink },
  connectionText: { marginTop: 3, fontSize: 12, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  space: { width: '47%', minHeight: 115, justifyContent: 'center', alignItems: 'center', borderWidth: 3 },
  spotId: { fontSize: 30, fontWeight: '800', color: colors.ink },
  status: { marginTop: 8, fontSize: 15, fontWeight: '700' },
  summary: { gap: 6 },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: colors.ink },
  summaryText: { fontSize: 13, lineHeight: 20, color: colors.muted },
});
