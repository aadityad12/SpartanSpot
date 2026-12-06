import { StyleSheet, Text, View } from 'react-native';
import { useParking } from '../../../store';
import { colors } from '../../../theme';
import { Card, SectionHeader } from '../../kit';
import { Button } from '../../ui';

function colorFor(status: string) {
  if (status === 'available') return colors.available;
  if (status === 'occupied') return colors.occupied;
  if (status === 'reserved') return colors.reserved;
  return colors.amber;
}

function labelFor(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/** Live A1-A4 status for Parking Services administrators. */
export function LiveDemoStatus() {
  const { feed, connected, stale, loading, refresh } = useParking();
  const spaces = [...(feed.spaces ?? [])].sort((first, second) => first.spot_id.localeCompare(second.spot_id));
  const live = connected && !stale;

  return (
    <View style={styles.wrap}>
      <SectionHeader title="SpartanSpot Demo Garage" />
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.dot, { backgroundColor: live ? colors.available : colors.amber }]} />
          <View style={styles.flex}>
            <Text style={styles.title}>{live ? 'Live camera connected' : 'Demo status available'}</Text>
            <Text style={styles.subtitle}>{live ? 'A1–A4 are coming from the real parking model.' : 'Start the camera to replace demo values with live detections.'}</Text>
          </View>
        </View>
        <View style={styles.grid}>
          {spaces.map(space => (
            <View key={space.spot_id} style={[styles.space, { borderColor: colorFor(space.status) }]}>
              <Text style={styles.spot}>{space.spot_id}</Text>
              <Text style={[styles.status, { color: colorFor(space.status) }]}>{labelFor(space.status)}</Text>
            </View>
          ))}
        </View>
        <Button title={loading ? 'Refreshing…' : 'Refresh demo status'} icon="refresh-cw" onPress={() => { void refresh(); }} disabled={loading} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  card: { gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  flex: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', color: colors.ink },
  subtitle: { marginTop: 3, fontSize: 12, lineHeight: 17, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  space: { width: '47%', minHeight: 78, borderWidth: 2, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  spot: { fontSize: 22, fontWeight: '800', color: colors.ink },
  status: { marginTop: 4, fontSize: 12, fontWeight: '700' },
});
