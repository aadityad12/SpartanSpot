import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import type { DailyReport } from '../../../mock/reports';
import { colors } from '../../../theme';
import { Banner, Card, SectionHeader } from '../../kit';
import { Button } from '../../ui';
import { exportReportPdf, type ExportOutcome } from './pdf';

type ExportState = { kind: 'idle' } | { kind: 'generating' } | { kind: 'done'; outcome: ExportOutcome } | { kind: 'error'; message: string };

const REPORT_EMAIL = 'parking-services@sjsu.edu';

const DONE_MESSAGE: Record<ExportOutcome, string> = {
  printed: 'Choose "Save as PDF" in the print dialog to keep a copy.',
  shared: 'The PDF was created and handed to the share sheet.',
  saved: 'The PDF was created on this device.',
};

// Keyed by the selected day in the parent, so changing the day resets the export state.
function ExportAction({ fileName, report, day }: { fileName: string; report: DailyReport; day: string }) {
  const [state, setState] = useState<ExportState>({ kind: 'idle' });

  const start = async () => {
    setState({ kind: 'generating' });
    try {
      const { outcome } = await exportReportPdf(report, fileName, day);
      setState({ kind: 'done', outcome });
    } catch (error) {
      setState({ kind: 'error', message: error instanceof Error ? error.message : 'Could not create the PDF.' });
    }
  };

  return (
    <View style={styles.action}>
      <Button
        title={state.kind === 'generating' ? 'Generating…' : 'Export PDF'}
        icon={state.kind === 'generating' ? 'loader' : 'download'}
        onPress={() => { void start(); }}
        disabled={state.kind === 'generating'}
      />
      {state.kind === 'done' ? (
        <Banner
          tone="success"
          title={`${fileName} ready`}
          message={DONE_MESSAGE[state.outcome]}
          onClose={() => setState({ kind: 'idle' })}
        />
      ) : null}
      {state.kind === 'error' ? (
        <Banner tone="error" title="Export failed" message={state.message} onClose={() => setState({ kind: 'idle' })} />
      ) : null}
    </View>
  );
}

export function ExportCard({ fileName, report, day }: { fileName: string; report: DailyReport; day: string }) {
  const [emailAuto, setEmailAuto] = useState(false);

  return (
    <View style={styles.wrap}>
      <SectionHeader title="Export" />
      <Card style={styles.card}>
        <ExportAction key={fileName} fileName={fileName} report={report} day={day} />
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={styles.switchLabel}>Email this report automatically at 11:59 PM</Text>
            <Text style={styles.switchHint}>
              {emailAuto ? `Scheduled · sent to ${REPORT_EMAIL} (demo)` : `Sent to ${REPORT_EMAIL}`}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Email this report automatically at 11:59 PM"
            value={emailAuto}
            onValueChange={setEmailAuto}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  card: { gap: 16 },
  action: { gap: 12 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchText: { flex: 1, gap: 2 },
  switchLabel: { fontSize: 14, fontWeight: '600', color: colors.ink },
  switchHint: { fontSize: 12, color: colors.muted },
});
