import type { ArchiveWork, Language } from '@/types/harq';
import { t } from '@/data/translations';

/**
 * Accent-, hyphen-, apostrophe- and punctuation-insensitive normalizer.
 * Ensures "Notre Dame" === "Notre-Dame", "Gaudí" === "gaudi", "Códice" === "codice".
 */
export function normalizeSearchText(raw: string): string {
  return (raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-‐-―'’`.,:/()[\]·•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Computes relevance score for a work against normalized query `nq`.
 * Returns 0 if no valid match (prevents false positives like "Mies" matching "Hatshepsut" via substrings).
 */
export function scoreWorkMatch(work: ArchiveWork, rawQuery: string, lang: Language): number {
  const nq = normalizeSearchText(rawQuery);
  if (!nq) return 1;
  const tokens = nq.split(' ').filter(Boolean);
  if (tokens.length === 0) return 1;

  const titleEs = normalizeSearchText(work.title.es);
  const titleEn = normalizeSearchText(work.title.en ?? '');
  const titleCur = normalizeSearchText(t(work.title, lang));
  const titles = `${titleCur} ${titleEs} ${titleEn}`;
  const architect = normalizeSearchText(`${t(work.architect, lang)} ${work.architect.es} ${work.architect.en ?? ''}`);
  const city = normalizeSearchText(`${t(work.city, lang)} ${work.city.es} ${work.city.en ?? ''}`);
  const country = normalizeSearchText(`${t(work.country, lang)} ${work.country.es} ${work.country.en ?? ''}`);
  const typology = normalizeSearchText(`${t(work.typology, lang)} ${work.typology.es} ${work.typology.en ?? ''}`);
  const materials = normalizeSearchText(`${work.materials ? t(work.materials, lang) : ''} ${work.materials?.es ?? ''} ${work.materials?.en ?? ''}`);
  const meta = `${work.dateLabel.es} ${work.unescoYear ? 'unesco' : ''} ${work.wonderKind ? 'maravilla wonder' : ''} ${work.pritzkerYear ? 'pritzker' : ''}`.toLowerCase();
  const idNorm = normalizeSearchText(work.id);

  const wholeWord = (hay: string, tok: string) => {
    if (!tok) return false;
    // CJK ideographs don't separate words with spaces
    if (/[\u3400-\u9fff]/.test(tok)) return hay.includes(tok);
    if (tok.length <= 2) return new RegExp(`(^|\\s)${escapeRegExp(tok)}(\\s|$)`).test(hay);
    return new RegExp(`(^|\\s)${escapeRegExp(tok)}`).test(hay);
  };

  // Every query token must match on word-prefix boundary in at least one high-signal field
  for (const tok of tokens) {
    const matched =
      wholeWord(titles, tok) ||
      wholeWord(architect, tok) ||
      wholeWord(city, tok) ||
      wholeWord(country, tok) ||
      wholeWord(idNorm, tok) ||
      wholeWord(typology, tok) ||
      wholeWord(materials, tok) ||
      wholeWord(meta, tok);
    if (!matched) return 0;
  }

  let score = 0;
  // Exact phrase bonuses (keeps exact title/architect first!)
  if (titleCur === nq || titleEs === nq || titleEn === nq) score += 200;
  else if (titles.includes(nq)) score += 120;
  if (architect.includes(nq)) score += 95;
  if (city.includes(nq)) score += 70;
  if (country.includes(nq)) score += 45;
  if (idNorm.includes(nq)) score += 40;

  for (const tok of tokens) {
    if (wholeWord(titles, tok)) score += 32;
    if (wholeWord(architect, tok)) score += 28;
    if (wholeWord(city, tok)) score += 16;
    if (wholeWord(country, tok)) score += 10;
    if (wholeWord(typology, tok)) score += 6;
    if (wholeWord(materials, tok)) score += 4;
  }
  return score;
}

export function searchAndRankWorks<T extends ArchiveWork>(
  list: T[],
  rawQuery: string,
  lang: Language,
): T[] {
  if (!rawQuery.trim()) return list;
  const scored: { w: T; s: number }[] = [];
  for (const w of list) {
    const s = scoreWorkMatch(w, rawQuery, lang);
    if (s > 0) scored.push({ w, s });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.map((x) => x.w);
}
