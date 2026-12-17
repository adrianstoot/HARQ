import { useEffect, useState } from 'react';
import type { Language } from '@/types/harq';

const labels = {
  start: ['Iniciar inmersión', 'Start immersion', 'Démarrer l’immersion', 'Iniciar imersão', 'Eintauchen', 'ابدأ التجربة', '开启沉浸体验'],
  skip: ['Omitir', 'Skip', 'Passer', 'Saltar', 'Überspringen', 'تخطّي', '跳过'],
  previous: ['Anterior', 'Previous', 'Précédent', 'Anterior', 'Zurück', 'السابق', '上一项'],
  next: ['Siguiente', 'Next', 'Suivant', 'Seguinte', 'Weiter', 'التالي', '下一项'],
  pause: ['Pausar rotación', 'Pause rotation', 'Suspendre la rotation', 'Pausar rotação', 'Drehung anhalten', 'إيقاف الدوران', '暂停轮播'],
  play: ['Reanudar rotación', 'Resume rotation', 'Relancer la rotation', 'Retomar rotação', 'Drehung fortsetzen', 'متابعة الدوران', '继续轮播'],
  reduce: ['Reducir movimiento', 'Reduce motion', 'Réduire les animations', 'Reduzir movimento', 'Bewegung reduzieren', 'تقليل الحركة', '减少动态效果'],
  eras: ['Épocas', 'Eras', 'Époques', 'Épocas', 'Epochen', 'العصور', '时代'],
  authors: ['Arquitectos', 'Architects', 'Architectes', 'Arquitetos', 'Architekten', 'معماريون', '建筑师'],
  wonders: ['Maravillas', 'Wonders', 'Merveilles', 'Maravilhas', 'Weltwunder', 'العجائب', '奇迹'],
  search: ['Buscar obra, ciudad, autor…', 'Search work, city, architect…', 'Œuvre, ville, architecte…', 'Obra, cidade, arquiteto…', 'Werk, Stadt, Architekt…', 'ابحث عن عمل أو مدينة أو معماري', '搜索作品、城市、建筑师…'],
  all: ['Todas las obras', 'All works', 'Toutes les œuvres', 'Todas as obras', 'Alle Werke', 'جميع الأعمال', '全部作品'],
  explore: ['Explorar época', 'Explore era', 'Explorer l’époque', 'Explorar época', 'Epoche erkunden', 'استكشف العصر', '探索时代'],
  view: ['Abrir ficha', 'View work', 'Voir la fiche', 'Ver ficha', 'Werk ansehen', 'عرض التفاصيل', '查看详情'],
  filters: ['Filtros', 'Filters', 'Filtres', 'Filtros', 'Filter', 'تصفية', '筛选'],
  reset: ['Restablecer', 'Reset', 'Réinitialiser', 'Repor', 'Zurücksetzen', 'إعادة الضبط', '重置'],
  any: ['Todos', 'All', 'Tous', 'Todos', 'Alle', 'الكل', '全部'],
  available: ['Estudio 3D disponible', '3D studio available', 'Studio 3D disponible', 'Estúdio 3D disponível', '3D-Studio verfügbar', 'استوديو متاح', '已有 3D 工作室'],
  planned: ['Estudio 3D pendiente', '3D studio planned', 'Studio 3D prévu', 'Estúdio 3D previsto', '3D-Studio geplant', 'استوديو قيد الإعداد', '3D 工作室待建'],
  distinction: ['Distinciones', 'Distinctions', 'Distinctions', 'Distinções', 'Auszeichnungen', 'التصنيفات', '荣誉'],
  ancient: ['Maravillas antiguas', 'Ancient wonders', 'Merveilles antiques', 'Maravilhas antigas', 'Antike Weltwunder', 'العجائب القديمة', '古代奇迹'],
  modern: ['Maravillas modernas', 'Modern wonders', 'Merveilles modernes', 'Maravilhas modernas', 'Moderne Weltwunder', 'العجائب الحديثة', '现代奇迹'],
  volume: ['Volumen', 'Volume', 'Tome', 'Volume', 'Band', 'المجلد', '卷'],
  chronology: ['Cronología romana', 'Roman timeline', 'Chronologie romaine', 'Cronologia romana', 'Römische Zeitachse', 'التسلسل الزمني الروماني', '罗马时间线'],
  empty: ['No se encontraron obras.', 'No works found.', 'Aucune œuvre trouvée.', 'Nenhuma obra encontrada.', 'Keine Werke gefunden.', 'لم يتم العثور على نتائج.', '未找到作品。'],
  index: ['Índice', 'Index', 'Index', 'Índice', 'Verzeichnis', 'الفهرس', '索引'],
  detail: ['Ver detalles', 'Details', 'Détails', 'Detalhes', 'Details', 'التفاصيل', '详情'],
  results: ['Resultados', 'Results', 'Résultats', 'Resultados', 'Ergebnisse', 'النتائج', '搜索结果'],
} as const;
const order: Record<Language, number> = { es: 0, en: 1, fr: 2, pt: 3, de: 4, ar: 5, zh: 6 };
export const archiveUI = (lang: Language) => (key: keyof typeof labels) => labels[key][order[lang]];
export const folio = (i: number) => String(i).padStart(2, '0');

export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const change = () => setMatches(media.matches);
    change();
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, [query]);
  return matches;
}

// Restart a full reading interval after any user interaction or tab switch.
export function useAdvance(enabled: boolean, selection: string, duration: number, advance: () => void) {
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  useEffect(() => {
    if (!enabled || !visible) return;
    const timeout = window.setTimeout(advance, duration);
    return () => window.clearTimeout(timeout);
  }, [enabled, selection, visible, duration, advance]);
  return enabled && visible;
}
