import type { ArchiveWork, Language } from '@/types/harq';
import { t } from '@/data/translations';
import bibliography from '@/data/bibliography.json';
import { loadStudyNotes } from '@/utils/studyNotes';

export type PortfolioPdfMode = 'single' | 'extended';

async function loadLocalImageDataUrl(src: string): Promise<{ dataUrl: string; fmt: 'JPEG' | 'PNG' } | null> {
  if (!src || /^https?:\/\//i.test(src) || /\.svg(?:$|\?)/i.test(src)) return null;
  try {
    const resp = await fetch(src);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    if (blob.type.includes('webp')) {
      // Convert WebP to PNG via offscreen canvas so jsPDF embeds cleanly at crisp resolution
      const bmp = await createImageBitmap(blob);
      const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(bmp.width * scale));
      cv.height = Math.max(1, Math.round(bmp.height * scale));
      const ctx = cv.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(bmp, 0, 0, cv.width, cv.height);
      bmp.close();
      return { dataUrl: cv.toDataURL('image/jpeg', 0.92), fmt: 'JPEG' };
    }
    const dataUrl: string = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error('read'));
      r.readAsDataURL(blob);
    });
    return { dataUrl, fmt: dataUrl.includes('image/png') ? 'PNG' : 'JPEG' };
  } catch {
    return null;
  }
}

async function loadSvgAsPngDataUrl(src: string): Promise<string | null> {
  if (!src || !/\.svg(?:$|\?)/i.test(src)) return null;
  try {
    const resp = await fetch(src);
    if (!resp.ok) return null;
    const txt = await resp.text();
    const blob = new Blob([txt], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });
      const cv = document.createElement('canvas');
      cv.width = 1600;
      cv.height = 1000;
      const ctx = cv.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#faf8f4';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      return cv.toDataURL('image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

function drawSiteLocator(doc: import('jspdf').jsPDF, x: number, y: number, w: number, h: number, lat: number | null, lng: number | null, cityLabel: string) {
  doc.setFillColor(242, 239, 232);
  doc.setDrawColor(196, 186, 168);
  doc.setLineWidth(0.3);
  doc.rect(x, y, w, h, 'FD');
  // Graticule grid
  doc.setDrawColor(218, 212, 200);
  doc.setLineWidth(0.15);
  for (let gx = x + w / 6; gx < x + w; gx += w / 6) doc.line(gx, y, gx, y + h);
  for (let gy = y + h / 4; gy < y + h; gy += h / 4) doc.line(x, gy, x + w, gy);

  // Equator & Prime Meridian
  const eqY = y + h / 2;
  const pmX = x + w / 2;
  doc.setDrawColor(168, 152, 126);
  doc.setLineWidth(0.25);
  doc.line(x, eqY, x + w, eqY);
  doc.line(pmX, y, pmX, y + h);

  if (lat !== null && lng !== null) {
    const px = x + ((lng + 180) / 360) * w;
    const py = y + ((90 - lat) / 180) * h;
    doc.setDrawColor(178, 120, 52);
    doc.setLineWidth(0.45);
    doc.circle(px, py, 3.6);
    doc.setFillColor(178, 120, 52);
    doc.circle(px, py, 1.4, 'F');
    doc.line(px - 7, py, px - 2.4, py);
    doc.line(px + 2.4, py, px + 7, py);
    doc.line(px, py - 7, px, py - 2.4);
    doc.line(px, py + 2.4, px, py + 7);
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(32, 30, 26);
    doc.text(`${cityLabel.toUpperCase()}  (${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(2)}°${lng >= 0 ? 'E' : 'O'})`, x + 3, y + h - 3);
  } else {
    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(110, 104, 94);
    doc.text('SIN COORDENADAS FIJAS', x + w / 2, y + h / 2 + 1, { align: 'center' });
  }
  // North arrow
  doc.setFont('courier', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(32, 30, 26);
  doc.text('N', x + w - 4.5, y + 6.5, { align: 'center' });
  doc.line(x + w - 4.5, y + 7.5, x + w - 4.5, y + 13);
}

/**
 * Professional A4 Vertical Architectural Portfolio Exporter (InDesign / ETSA monograph quality).
 * - 'single': 1 folio A4 vertical occupying the full sheet cleanly (bold title, adapted photos, locator map, project specs).
 * - 'extended': 5 folios A4 vertical technical dossier (Cover, Project Sheet, Construction & Materiality, Site & Plan, History/Sources/Notes).
 */
export async function exportEditorialSheetPdf(
  work: ArchiveWork,
  lang: Language = 'es',
  mode: PortfolioPdfMode = 'single',
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const H = 297;
  const M = 14;
  const CW = W - M * 2;
  const es = lang === 'es';

  const hero = await loadLocalImageDataUrl(work.image);
  const secondarySrc = (work.secondaryImages ?? []).find((s) => !/\.svg(?:$|\?)/i.test(s));
  const secondary = secondarySrc ? await loadLocalImageDataUrl(secondarySrc) : null;
  const planPng = work.planImage ? await loadSvgAsPngDataUrl(work.planImage) : null;
  const ref = bibliography.entries[work.yearSort < 400 ? 0 : work.yearSort < 1600 ? 2 : 5];

  const paintPaper = () => {
    doc.setFillColor(250, 248, 244); // Warm ivory print stock
    doc.rect(0, 0, W, H, 'F');
    doc.setDrawColor(210, 202, 188);
    doc.setLineWidth(0.25);
    doc.rect(M - 2, M - 2, CW + 4, H - (M - 2) * 2);
  };

  const paintFooter = (pageNo: number, totalPages: number) => {
    doc.setDrawColor(205, 196, 182);
    doc.setLineWidth(0.25);
    doc.line(M, H - 18, W - M, H - 18);
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(110, 102, 92);
    doc.text('HARQ · ARCHIVO ARQUITECTÓNICO EDITORIAL', M, H - 13);
    doc.text(`${pageNo} / ${totalPages}`, W - M, H - 13, { align: 'right' });
  };

  const drawLabelValue = (label: string, value: string, x: number, y: number, w: number): number => {
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(168, 114, 52);
    doc.text(label.toUpperCase(), x, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(28, 26, 22);
    const wrapped = doc.splitTextToSize(value || '—', w);
    doc.text(wrapped, x, y + 4.4);
    return y + 7.2 + wrapped.length * 4.2;
  };

  const cityName = t(work.city, lang);
  const countryName = t(work.country, lang);
  const archName = t(work.architect, lang);
  const dateText = t(work.dateLabel, lang);
  const typoText = t(work.typology, lang);
  const matText = t(work.materials, lang);
  const dimText = t(work.dimensions, lang);
  const summaryText = t(work.summary, lang);
  const srcNote = (work.sources ?? []).slice(0, 4).join(' · ') || 'Archivo documental HARQ';

  // ── SINGLE FOLIO A4 VERTICAL ──────────────────────────────────────────────
  if (mode === 'single') {
    paintPaper();
    // Header ribbon
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(168, 114, 52);
    doc.text(`PORTFOLIO A4 · ${work.numberCode ?? work.id.toUpperCase()} · ${work.isMandatoryRecognition ? 'TRACK UNI (143)' : 'ARCHIVO GLOBAL'}`, M, M + 5);
    doc.setTextColor(110, 102, 92);
    doc.text(dateText, W - M, M + 5, { align: 'right' });

    // Bold title
    doc.setFont('times', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(20, 18, 16);
    const tLines = doc.splitTextToSize(t(work.title, lang), CW);
    doc.text(tLines, M, M + 16);
    let y = M + 16 + tLines.length * 9.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(96, 86, 72);
    doc.text(`${cityName}, ${countryName}  ·  ${archName}`, M, y);
    y += 5;

    // Adapted photo band: 2-column if exterior + secondary exist, else full-width hero (adapts cleanly for temples/ruins!)
    const imgH = 88;
    if (hero && secondary) {
      const gap = 4;
      const hw = (CW - gap) * 0.62;
      const sw = CW - gap - hw;
      doc.addImage(hero.dataUrl, hero.fmt, M, y, hw, imgH, undefined, 'MEDIUM');
      doc.addImage(secondary.dataUrl, secondary.fmt, M + hw + gap, y, sw, imgH, undefined, 'MEDIUM');
    } else if (hero) {
      doc.addImage(hero.dataUrl, hero.fmt, M, y, CW, imgH, undefined, 'MEDIUM');
    } else {
      doc.setFillColor(232, 228, 220);
      doc.rect(M, y, CW, imgH, 'F');
    }
    y += imgH + 7;

    // Project specs 2-column editorial grid
    const colW = (CW - 8) / 2;
    let ly = y;
    ly = drawLabelValue(es ? 'Arquitecto / Maestros' : 'Architect / Builders', archName, M, ly, colW);
    ly = drawLabelValue(es ? 'Tipología y corriente' : 'Typology & movement', typoText, M, ly, colW);
    ly = drawLabelValue(es ? 'Sistema constructivo y materiales' : 'Construction & materials', matText, M, ly, colW);
    ly = drawLabelValue(es ? 'Dimensiones principales' : 'Key dimensions', dimText, M, ly, colW);
    ly = drawLabelValue(es ? 'Estado de conservación' : 'Conservation state', work.conservationState ?? (es ? 'Documentado' : 'Documented'), M, ly, colW);

    // Right column: Summary + Locator map + Sources
    let ry = y;
    ry = drawLabelValue(es ? 'Síntesis de proyecto' : 'Project synthesis', summaryText, M + colW + 8, ry, colW);
    drawSiteLocator(doc, M + colW + 8, Math.max(ry + 1, y + 40), colW, 38, work.lat, work.lng, cityName);

    const bottomY = Math.max(ly, Math.max(ry + 1, y + 40) + 42) + 3;
    if (bottomY < H - 30) {
      doc.setDrawColor(218, 210, 196);
      doc.line(M, bottomY - 2, W - M, bottomY - 2);
      doc.setFont('courier', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(96, 88, 78);
      doc.text(doc.splitTextToSize(`${es ? 'FUENTES' : 'SOURCES'}: ${srcNote}${ref ? `  |  ${ref.author} — ${ref.title}` : ''}`, CW), M, bottomY + 3);
    }

    paintFooter(1, 1);
    doc.save(`HARQ-A4-${work.id}.pdf`);
    return;
  }

  // ── EXTENDED 5-FOLIO A4 VERTICAL DOSSIER ──────────────────────────────────
  const TOTAL = 5;

  // Folio 1: Editorial Cover
  paintPaper();
  doc.setFillColor(18, 20, 24);
  doc.rect(M, M, CW, 46, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(228, 197, 135);
  doc.text(`HARQ · DOSSIER TÉCNICO A4 · 5 FOLIOS · ${work.numberCode ?? work.id.toUpperCase()}`, M + 8, M + 12);
  doc.setFont('times', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(250, 246, 238);
  const coverTitle = doc.splitTextToSize(t(work.title, lang), CW - 16);
  doc.text(coverTitle, M + 8, M + 25);
  if (hero) {
    doc.addImage(hero.dataUrl, hero.fmt, M, M + 52, CW, 146, undefined, 'MEDIUM');
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(40, 36, 30);
  doc.text(`${cityName}, ${countryName}  ·  ${dateText}`, M, M + 210);
  doc.text(`${es ? 'Arquitecto / Tradición:' : 'Architect / Tradition:'} ${archName}`, M, M + 217);
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 108, 92);
  doc.text(es ? '01 Portada  ·  02 Proyecto  ·  03 Construcción  ·  04 Emplazamiento y plano  ·  05 Fuentes y notas' : '01 Cover  ·  02 Project  ·  03 Construction  ·  04 Site & Plan  ·  05 Sources & Notes', M, M + 230);
  paintFooter(1, TOTAL);

  // Folio 2: Architectural Project Sheet
  doc.addPage();
  paintPaper();
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(168, 114, 52);
  doc.text(es ? '02 · FICHA DE PROYECTO Y ANÁLISIS' : '02 · PROJECT SHEET & ANALYSIS', M, M + 6);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(20, 18, 16);
  doc.text(t(work.title, lang), M, M + 16);
  let y2 = M + 26;
  y2 = drawLabelValue(es ? 'Tipología y corriente' : 'Typology & movement', typoText, M, y2, CW);
  y2 = drawLabelValue(es ? 'Síntesis arquitectónica' : 'Architectural synthesis', summaryText, M, y2 + 2, CW);
  if (work.highlights?.length) {
    y2 = drawLabelValue(es ? 'Claves compositivas y espaciales' : 'Key spatial & compositional highlights', work.highlights.map((h) => `• ${t(h, lang)}`).join('\n'), M, y2 + 3, CW);
  }
  if (secondary) {
    doc.addImage(secondary.dataUrl, secondary.fmt, M, Math.min(y2 + 8, 182), CW, 82, undefined, 'MEDIUM');
  }
  paintFooter(2, TOTAL);

  // Folio 3: Construction & Materiality
  doc.addPage();
  paintPaper();
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(168, 114, 52);
  doc.text(es ? '03 · CONSTRUCCIÓN, MATERIALES Y CONSERVACIÓN' : '03 · CONSTRUCTION, MATERIALS & CONSERVATION', M, M + 6);
  let y3 = M + 18;
  y3 = drawLabelValue(es ? 'Materiales constructivos' : 'Materials', matText, M, y3, CW);
  y3 = drawLabelValue(es ? 'Dimensiones principales' : 'Key dimensions', dimText, M, y3 + 4, CW);
  y3 = drawLabelValue(es ? 'Estado de conservación' : 'Conservation state', work.conservationState ?? (es ? 'Ver ficha digital' : 'See digital monograph'), M, y3 + 4, CW);
  if (work.restauracion?.length) {
    y3 = drawLabelValue(es ? 'Capas de restauración documentadas' : 'Documented restoration layers', work.restauracion.map((r) => `• ${r}`).join('\n'), M, y3 + 4, CW);
  }
  paintFooter(3, TOTAL);

  // Folio 4: Site Locator & CAD Plan
  doc.addPage();
  paintPaper();
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(168, 114, 52);
  doc.text(es ? '04 · EMPLAZAMIENTO Y PLANIMETRÍA' : '04 · SITE & PLAN DRAWINGS', M, M + 6);
  drawSiteLocator(doc, M, M + 14, CW, 84, work.lat, work.lng, `${cityName}, ${countryName}`);
  if (planPng) {
    doc.setFont('courier', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(110, 102, 92);
    doc.text(work.planCaption ? t(work.planCaption, lang) : 'HARQ CAD SCHEMATIC PLAN', M, M + 108);
    doc.addImage(planPng, 'PNG', M, M + 112, CW, 128, undefined, 'FAST');
  } else {
    doc.setFillColor(240, 236, 228);
    doc.rect(M, M + 112, CW, 90, 'F');
    doc.setFont('courier', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 110, 96);
    doc.text(es ? 'Plano real pendiente de registro en archivo' : 'Verified plan pending in archive', W / 2, M + 157, { align: 'center' });
  }
  paintFooter(4, TOTAL);

  // Folio 5: Historical Sources, Bibliography & Study Notes
  doc.addPage();
  paintPaper();
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(168, 114, 52);
  doc.text(es ? '05 · FUENTES DOCUMENTALES Y NOTAS DE ESTUDIO' : '05 · SOURCES & STUDY NOTES', M, M + 6);
  let y5 = M + 18;
  y5 = drawLabelValue(es ? 'Fuentes citadas (sin enlaces externos)' : 'Cited sources (no external links)', srcNote, M, y5, CW);
  if (ref) {
    y5 = drawLabelValue(es ? 'Tratado / referencia histórica' : 'Canonical treaty reference', `${ref.author} — ${ref.title} (${ref.sourceLabel})`, M, y5 + 4, CW);
  }
  const notes = loadStudyNotes().filter((n) => n.workId === work.id);
  const notesText = notes.length > 0
    ? notes.map((n, i) => `${i + 1}. ${n.text}`).join('\n')
    : (es ? 'Espacio libre para apuntes manuscritos o de clase.' : 'Open space for handwritten or class notes.');
  y5 = drawLabelValue(es ? 'Notas guardadas del usuario' : 'Saved study notes', notesText, M, y5 + 6, CW);

  // Ruled note lines
  doc.setDrawColor(218, 212, 200);
  doc.setLineWidth(0.2);
  for (let ly = Math.max(y5 + 8, 128); ly < H - 30; ly += 9) {
    doc.line(M, ly, W - M, ly);
  }
  paintFooter(5, TOTAL);

  doc.save(`HARQ-Dossier-5F-${work.id}.pdf`);
}
