import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { getGarage } from '../../../mock/garages';
import type { DailyReport } from '../../../mock/reports';
import { colors } from '../../../theme';
import { hourLabel, money } from './format';

function escape(text: string | number): string {
  return String(text).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
}

function garageName(id: string): string {
  return getGarage(id)?.name ?? id;
}

// The daily report as a printable HTML page; the same markup becomes the PDF on every platform.
export function reportHtml(report: DailyReport, title: string, day: string): string {
  const { totals } = report;
  const kpis: [string, string, string][] = [
    ['Cars parked', totals.carsParked.toLocaleString('en-US'), 'Entries all day'],
    ['Unique plates', totals.uniquePlates.toLocaleString('en-US'), 'Distinct vehicles'],
    ['Peak occupancy', `${totals.peakOccupancyPercent}%`, `At ${hourLabel(totals.peakHour)}`],
    ['Reservations', String(totals.reservations), 'Made through the app'],
    ['Violations', String(totals.violations), 'Cited, warned or pending'],
    ['Revenue', money(totals.revenue.total), `${money(totals.revenue.permits)} permits · ${money(totals.revenue.reservations)} reservations`],
  ];
  const rows = (cells: (string | number)[][]) =>
    cells.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('');

  const garageRows = rows(report.byGarage.map(row => [
    garageName(row.garageId), row.cars, `${row.peakPercent}%`, row.reservations, row.violations,
  ]));
  const hourlyRows = rows(report.hourly.map(point => [hourLabel(point.hour), point.entries, `${point.occupancyPercent}%`]));
  const violationRows = report.violations.length
    ? rows(report.violations.map(item => [item.time, `${item.plate} (${item.state})`, garageName(item.garageId), item.type, item.status]))
    : '<tr><td colspan="5">No violations recorded.</td></tr>';

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>${escape(title)}</title>
<style>
  @page { margin: 18mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${colors.ink}; margin: 0; font-size: 11px; }
  header { border-bottom: 3px solid ${colors.gold}; padding-bottom: 10px; margin-bottom: 16px; }
  .brand { color: ${colors.primary}; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
  .brand span { color: ${colors.gold}; font-weight: 400; }
  h1 { font-size: 16px; margin: 6px 0 2px; }
  .muted { color: ${colors.muted}; }
  h2 { font-size: 13px; color: ${colors.primary}; margin: 18px 0 6px; }
  .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .kpi { border: 1px solid ${colors.border}; border-radius: 8px; padding: 8px 10px; }
  .kpi .label { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: ${colors.muted}; }
  .kpi .value { font-size: 18px; font-weight: 700; margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: ${colors.muted}; border-bottom: 1px solid ${colors.border}; padding: 5px 6px; }
  td { padding: 5px 6px; border-bottom: 1px solid ${colors.border}; }
  tr { break-inside: avoid; }
  .columns { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  footer { margin-top: 20px; font-size: 9px; color: ${colors.muted}; }
</style></head>
<body>
  <header>
    <div class="brand">Spartan<span>Spot</span></div>
    <h1>Daily parking report · ${escape(day)}</h1>
    <div class="muted">SJSU Parking Services · generated ${escape(new Date().toLocaleString('en-US'))}</div>
  </header>

  <h2>Summary</h2>
  <div class="kpis">
    ${kpis.map(([label, value, sub]) => `<div class="kpi"><div class="label">${escape(label)}</div><div class="value">${escape(value)}</div><div class="muted">${escape(sub)}</div></div>`).join('')}
  </div>

  <h2>By garage</h2>
  <table><thead><tr><th>Garage</th><th>Cars</th><th>Peak</th><th>Reservations</th><th>Violations</th></tr></thead>
  <tbody>${garageRows}</tbody></table>

  <div class="columns">
    <div>
      <h2>Hourly activity</h2>
      <table><thead><tr><th>Hour</th><th>Entries</th><th>Occupancy</th></tr></thead><tbody>${hourlyRows}</tbody></table>
    </div>
    <div>
      <h2>Violations</h2>
      <table><thead><tr><th>Time</th><th>Plate</th><th>Garage</th><th>Type</th><th>Status</th></tr></thead><tbody>${violationRows}</tbody></table>
    </div>
  </div>

  <footer>SpartanSpot · CMPE 131 project prototype · figures are sample data.</footer>
</body></html>`;
}

// Web: print the report from a hidden frame; the browser's "Save as PDF" writes the file, named
// after the document title. expo-print's web build can only print the whole app page.
function printOnWeb(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
    document.body.appendChild(frame);
    const view = frame.contentWindow;
    if (!view) {
      frame.remove();
      reject(new Error('Could not open the print view.'));
      return;
    }
    view.document.open();
    view.document.write(html);
    view.document.close();
    // Give the frame a moment to lay out before opening the print dialog.
    setTimeout(() => {
      view.focus();
      view.print();
      // print() blocks until the dialog closes in most browsers; remove the frame afterwards.
      setTimeout(() => frame.remove(), 1000);
      resolve();
    }, 250);
  });
}

export type ExportOutcome = 'printed' | 'shared' | 'saved';

export async function exportReportPdf(report: DailyReport, fileName: string, day: string): Promise<{ outcome: ExportOutcome; uri?: string }> {
  const title = fileName.replace(/\.pdf$/i, '');
  const html = reportHtml(report, title, day);
  if (Platform.OS === 'web') {
    await printOnWeb(html);
    return { outcome: 'printed' };
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: fileName });
    return { outcome: 'shared', uri };
  }
  return { outcome: 'saved', uri };
}
