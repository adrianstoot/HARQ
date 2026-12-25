/**
 * Zero-backend collaborative study helpers for HARQ:
 * - Local per-monument study notes saved in localStorage
 * - Export/Import `.harqnotes.json` packs for WhatsApp/Discord study groups
 * - Shareable "Ruta de Clase" URL generator (multi-stop itinerary in hash)
 */

export interface StudyNote {
  id: string;
  workId: string;
  text: string;
  createdAt: string;
}

const NOTES_KEY = 'harq_study_notes_v1';

export function loadStudyNotes(): StudyNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStudyNotes(notes: StudyNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage errors
  }
}

export function addStudyNote(workId: string, text: string): StudyNote[] {
  const clean = text.trim();
  if (!clean) return loadStudyNotes();
  const next: StudyNote[] = [
    {
      id: `n-${Date.now().toString(36)}`,
      workId,
      text: clean.slice(0, 600),
      createdAt: new Date().toISOString().slice(0, 10),
    },
    ...loadStudyNotes(),
  ];
  saveStudyNotes(next);
  return next;
}

export function removeStudyNote(noteId: string): StudyNote[] {
  const next = loadStudyNotes().filter((n) => n.id !== noteId);
  saveStudyNotes(next);
  return next;
}

export function exportNotesPack(workId?: string): void {
  const all = loadStudyNotes();
  const list = workId ? all.filter((n) => n.workId === workId) : all;
  const payload = {
    schema: 'harqnotes-v1',
    exportedAt: new Date().toISOString(),
    notes: list,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = workId ? `HARQ-notas-${workId}.harqnotes.json` : 'HARQ-notas.harqnotes.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

export function importNotesPackJson(jsonText: string): number {
  const parsed = JSON.parse(jsonText);
  const incoming: unknown[] = Array.isArray(parsed?.notes) ? parsed.notes : [];
  const existing = loadStudyNotes();
  const seen = new Set(existing.map((n) => n.id));
  let added = 0;
  for (const raw of incoming) {
    const item = raw as Partial<StudyNote>;
    if (typeof item.workId === 'string' && typeof item.text === 'string' && item.text.trim()) {
      const id = typeof item.id === 'string' && !seen.has(item.id) ? item.id : `imp-${Date.now().toString(36)}-${added}`;
      seen.add(id);
      existing.unshift({
        id,
        workId: item.workId,
        text: item.text.trim().slice(0, 600),
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString().slice(0, 10),
      });
      added += 1;
    }
  }
  saveStudyNotes(existing);
  return added;
}

export function buildClassRouteUrl(workIds: string[]): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const clean = [...new Set(workIds.filter(Boolean))].slice(0, 12);
  return `${base}#/obra/${encodeURIComponent(clean[0] ?? 'panteon')}?ruta=${encodeURIComponent(clean.join(','))}`;
}
