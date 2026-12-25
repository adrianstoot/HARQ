import { jsPDF } from 'jspdf';
import type { ConqRoute } from '@/data/explorersData';

export interface ExpeditionPdfInput {
  route: ConqRoute;
  totalKm: number;
  durationLabel: string;
  fleetShips?: string;
  crewEstimate?: string;
  lang: 'es' | 'en';
}

/** Exports a clean A4 editorial architectural/historical dossier PDF locally using jsPDF (zero server calls). */
export function exportExpeditionDossierPdf(input: ExpeditionPdfInput) {
  const { route, totalKm, durationLabel, fleetShips, crewEstimate, lang } = input;
  const es = lang === 'es';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = 18;

  // Editorial header rule
  doc.setDrawColor(196, 138, 90);
  doc.setLineWidth(0.7);
  doc.line(margin, y, w - margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 96, 70);
  doc.text(`HARQ ARCHIVE · ${es ? 'DOSSIER DE EXPEDICIÓN' : 'EXPEDITION DOSSIER'}`, margin, y);
  doc.text(route.dates, w - margin, y, { align: 'right' });
  y += 9;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(22, 22, 26);
  const titleLines = doc.splitTextToSize(route.title, w - margin * 2);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 3;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 76, 70);
  doc.text(route.protagonists, margin, y);
  y += 8;

  // KPI strip
  doc.setDrawColor(210, 204, 194);
  doc.setFillColor(246, 243, 236);
  doc.rect(margin, y, w - margin * 2, 16, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(120, 112, 100);
  doc.text(es ? 'DISTANCIA ESTIMADA' : 'ESTIMATED DISTANCE', margin + 5, y + 6);
  doc.text(es ? 'DURACIÓN' : 'DURATION', margin + 62, y + 6);
  doc.text(es ? 'TIPO / ESCALAS' : 'MODE / STOPS', margin + 114, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(22, 22, 26);
  doc.text(`${totalKm.toLocaleString('es-ES')} km`, margin + 5, y + 12);
  doc.text(durationLabel, margin + 62, y + 12);
  doc.text(`${route.type} · ${route.waypoints.length}`, margin + 114, y + 12);
  y += 23;

  const addSection = (label: string, body: string) => {
    if (!body?.trim()) return;
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(156, 104, 60);
    doc.text(label.toUpperCase(), margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(36, 36, 40);
    const lines = doc.splitTextToSize(body, w - margin * 2);
    doc.text(lines, margin, y);
    y += lines.length * 4.6 + 6;
  };

  addSection(es ? 'Resumen histórico' : 'Historical summary', route.summary);
  if (fleetShips) addSection(es ? 'Flota y tripulación' : 'Fleet & crew', `${fleetShips}${crewEstimate ? ` — ${crewEstimate}` : ''}`);
  addSection(es ? 'Perspectiva indígena' : 'Indigenous perspective', route.indigenous_perspective);
  addSection(es ? 'Consecuencias documentadas' : 'Documented consequences', route.violence_and_consequences);

  if (route.waypoints.length > 0) {
    if (y > 240) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(156, 104, 60);
    doc.text(es ? 'ESCALAS DOCUMENTADAS' : 'DOCUMENTED WAYPOINTS', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(40, 40, 46);
    route.waypoints.forEach((wp, i) => {
      if (y > 276) { doc.addPage(); y = 20; }
      const coordStr = wp.coordinates ? `${wp.coordinates[1].toFixed(2)}, ${wp.coordinates[0].toFixed(2)}` : (es ? 'sin coord. exacta' : 'no exact coord.');
      doc.text(`${i + 1}. ${wp.name_historic} (${wp.date || route.dates}) — ${coordStr}`, margin, y);
      y += 4.8;
    });
  }

  doc.setFontSize(7.5);
  doc.setTextColor(135, 130, 122);
  doc.text('HARQ — Let’s rebuild the world · https://adrianstoot.github.io/HARQ/', margin, 287);

  const safeName = route.id.replace(/[^a-z0-9-_]+/gi, '_').toLowerCase();
  doc.save(`HARQ_${safeName}.pdf`);
}
