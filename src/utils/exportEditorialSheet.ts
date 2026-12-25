import type { ArchiveWork, Language } from '@/types/harq';
import { t } from '@/data/translations';
import bibliography from '@/data/bibliography.json';

/**
 * Generates an editorial architectural study plate (A3 landscape PDF) directly in the browser
 * using HARQ's existing jsPDF bundle — zero server cost, zero external CORS errors.
 */
export async function exportEditorialSheetPdf(work: ArchiveWork, lang: Language = 'es'): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a3' });
  const W = 420;
  const H = 297;

  // Graphite volcanic background
  doc.setFillColor(11, 12, 14);
  doc.rect(0, 0, W, H, 'F');

  // Crisp 1pt bone registration frame + bronze-terracotta corner marks
  doc.setDrawColor(72, 68, 60);
  doc.setLineWidth(0.35);
  doc.rect(14, 14, W - 28, H - 28);

  doc.setDrawColor(196, 138, 90);
  doc.setLineWidth(0.8);
  const c = 8;
  // TL, TR, BL, BR corner registration ticks
  doc.line(14, 14, 14 + c, 14); doc.line(14, 14, 14, 14 + c);
  doc.line(W - 14 - c, 14, W - 14, 14); doc.line(W - 14, 14, W - 14, 14 + c);
  doc.line(14, H - 14, 14 + c, H - 14); doc.line(14, H - 14 - c, 14, H - 14);
  doc.line(W - 14 - c, H - 14, W - 14, H - 14); doc.line(W - 14, H - 14 - c, W - 14, H - 14 - c);

  // Header metadata line
  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(196, 138, 90);
  const headerTag = `HARQ · LAMINA EDITORIAL A3 · ${work.numberCode ?? work.id.toUpperCase()} · ${work.isMandatoryRecognition ? 'TRACK UNI (143)' : 'ARCHIVO GLOBAL'}`;
  doc.text(headerTag, 24, 27);

  doc.setTextColor(140, 136, 126);
  const coordsText =
    work.lat !== null && work.lng !== null
      ? `${Math.abs(work.lat).toFixed(4)}°${work.lat >= 0 ? 'N' : 'S'}  ${Math.abs(work.lng).toFixed(4)}°${work.lng >= 0 ? 'E' : 'O'}`
      : 'PROYECTO TEÓRICO (SIN COORD.)';
  doc.text(coordsText, W - 24, 27, { align: 'right' });

  doc.setDrawColor(72, 68, 60);
  doc.setLineWidth(0.25);
  doc.line(24, 32, W - 24, 32);

  // Title block
  doc.setFont('times', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(234, 227, 210);
  const titleLines = doc.splitTextToSize(t(work.title, lang), 260);
  doc.text(titleLines, 24, 52);

  let y = 52 + titleLines.length * 12;
  doc.setFont('courier', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(196, 138, 90);
  doc.text(`${t(work.city, lang)}, ${t(work.country, lang)}  ·  ${t(work.dateLabel, lang)}  ·  ${t(work.architect, lang)}`, 24, y);

  // Left technical spec columns
  y += 16;
  const leftW = 195;
  const drawField = (label: string, value: string, topY: number) => {
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(140, 136, 126);
    doc.text(label.toUpperCase(), 24, topY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(234, 227, 210);
    const wrapped = doc.splitTextToSize(value || '—', leftW);
    doc.text(wrapped, 24, topY + 6);
    return topY + 10 + wrapped.length * 5.2;
  };

  y = drawField(lang === 'es' ? 'Tipología y sistema' : 'Typology & system', t(work.typology, lang), y);
  y = drawField(lang === 'es' ? 'Dimensiones principales' : 'Key dimensions', t(work.dimensions, lang), y + 2);
  y = drawField(lang === 'es' ? 'Materiales constructivos' : 'Materials', t(work.materials, lang), y + 2);
  y = drawField(lang === 'es' ? 'Síntesis arquitectónica' : 'Architectural summary', t(work.summary, lang), y + 2);

  if (work.highlights && work.highlights.length > 0) {
    const hiText = work.highlights.slice(0, 3).map((h) => `• ${t(h, lang)}`).join('\n');
    drawField(lang === 'es' ? 'Claves de análisis' : 'Key analysis points', hiText, y + 4);
  }

  // Right schematic blueprint frame + source attribution
  const rx = 240;
  const rw = W - 24 - rx;
  doc.setFillColor(16, 18, 22);
  doc.setDrawColor(92, 86, 76);
  doc.setLineWidth(0.35);
  doc.rect(rx, 74, rw, 150, 'FD');

  // Subtle metric grid inside schematic box
  doc.setDrawColor(40, 42, 46);
  doc.setLineWidth(0.15);
  for (let gx = rx + 16; gx < rx + rw; gx += 16) doc.line(gx, 74, gx, 224);
  for (let gy = 90; gy < 224; gy += 16) doc.line(rx, gy, rx + rw, gy);

  // Attempt safe same-origin image embed (skips cleanly if remote CDN blocks canvas)
  let embedded = false;
  if (work.image && !/^https?:\/\//i.test(work.image)) {
    try {
      const resp = await fetch(work.image);
      if (resp.ok) {
        const blob = await resp.blob();
        const dataUrl: string = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.onerror = () => reject(new Error('read'));
          r.readAsDataURL(blob);
        });
        const imgFmt = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(dataUrl, imgFmt, rx + 6, 80, rw - 12, 134, undefined, 'FAST');
        embedded = true;
      }
    } catch {
      embedded = false;
    }
  }
  if (!embedded) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(140, 136, 126);
    doc.text('RECUADRO PARA CROQUIS / IMAGEN LOCAL', rx + rw / 2, 146, { align: 'center' });
    doc.setFontSize(8);
    doc.text(work.id.toUpperCase(), rx + rw / 2, 154, { align: 'center' });
  }

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(140, 136, 126);
  const srcNote = (work.sources ?? []).slice(0, 2).join(' · ') || 'Archivo HARQ';
  doc.text(doc.splitTextToSize(`FUENTES: ${srcNote}`, rw), rx, 234);

  // Canonical treaty reference matching era
  const ref = bibliography.entries[work.yearSort < 400 ? 0 : work.yearSort < 1600 ? 2 : 5];
  if (ref) {
    doc.setTextColor(196, 138, 90);
    doc.text(
      doc.splitTextToSize(`REFERENCIA: ${ref.author} — ${ref.title} (${ref.sourceLabel})`, rw),
      rx,
      250,
    );
  }

  // Footer band with live HARQ deep link
  doc.setDrawColor(72, 68, 60);
  doc.line(24, H - 28, W - 24, H - 28);
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(234, 227, 210);
  doc.text(`HARQ — Let's rebuild the world`, 24, H - 20);
  doc.setTextColor(140, 136, 126);
  doc.text(`https://adrianstoot.github.io/HARQ/#/obra/${work.id}`, W - 24, H - 20, { align: 'right' });

  doc.save(`HARQ-Lamina-${work.id}.pdf`);
}
