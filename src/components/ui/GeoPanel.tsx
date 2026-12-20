import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Crosshair,
  Download,
  Grid3X3,
  LocateFixed,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { MAPPED_WORKS as WORKS } from '@/data/catalog';
import { isRtlLanguage, L, t } from '@/data/translations';
import {
  asGeoJSON,
  availableProjectionsFor,
  epsg,
  formatDMS,
  fromUTM,
  labelStatus,
  pointSource,
  projectPoint,
  readNumber,
  readPoint,
  toUTM,
  validPoint,
  type Location,
  type ProjectedCrsId,
} from '@/geo/coordinates';
import './geoPanel.css';

interface Props {
  lang: Language;
  label: string;
  value: Location;
  spacing: number;
  onLocate: (p: Location) => void;
  onGrid: (distance: number) => void;
  onCentre: () => void;
  onWork: (w: WorkItem) => void;
  onClose: () => void;
}

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const CRS_SHORT: Record<ProjectedCrsId, string> = {
  utm: 'UTM',
  mercator: '3857',
  merchich: 'Merchich',
  etrs89: 'ETRS89',
  laea: 'LAEA',
};

export function GeoPanel({ value, label, spacing, lang, onLocate, onGrid, onCentre, onWork, onClose }: Props) {
  const { point, source, work } = value;
  const rtl = isRtlLanguage(lang);
  const [query, setQuery] = useState('');
  const [crs, setCrs] = useState<ProjectedCrsId>('utm');
  const [edit, setEdit] = useState<'geo' | 'utm'>();
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState('');
  const file = useRef<HTMLInputElement>(null);

  const availCrs = useMemo(() => availableProjectionsFor(point), [point]);
  const activeCrs: ProjectedCrsId = availCrs.includes(crs) ? crs : 'utm';
  const projected = useMemo(() => toUTM(point), [point]);
  const activeProjection = useMemo(() => projectPoint(point, activeCrs), [point, activeCrs]);
  const code = projected && epsg(projected);

  const name = work
    ? t(work.title, lang)
    : source === 'centre'
      ? L(lang, { es: 'Centro del mapa', en: 'Map centre', fr: 'Centre de la carte', pt: 'Centro do mapa', de: 'Kartenmitte', ar: 'مركز الخريطة', zh: '地图中心' })
      : source === 'file'
        ? 'GeoJSON'
        : source === 'map'
          ? L(lang, { es: 'Punto del mapa', en: 'Map point', fr: 'Point sur la carte', pt: 'Ponto do mapa', de: 'Kartenpunkt', ar: 'نقطة على الخريطة', zh: '地图点位' })
          : L(lang, { es: 'Coordenadas introducidas', en: 'Entered point', fr: 'Coordonnées saisies', pt: 'Coordenadas inseridas', de: 'Eingegebene Koordinaten', ar: 'إحداثيات مدخلة', zh: '输入坐标' });

  const term = normalize(query);
  const results = term
    ? WORKS.filter(
        (w) =>
          validPoint(w) &&
          normalize([t(w.title, lang), w.title.es, t(w.city, lang), t(w.country, lang), w.numberCode].join(' ')).includes(
            term,
          ),
      ).slice(0, 8)
    : [];
  const coords = point.lat.toFixed(6) + ', ' + point.lng.toFixed(6);
  const review = work && labelStatus(work) === 'review';
  const credit = work && pointSource(work);

  useEffect(() => {
    setEdit(undefined);
    setQuery('');
    setCopied('');
    setMessage('');
  }, [value]);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(''), 1500);
    return () => window.clearTimeout(id);
  }, [copied]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const number = (key: string) => readNumber(String(data.get(key)));
    const p =
      edit === 'utm'
        ? fromUTM({
            zone: number('zone'),
            hemisphere: data.get('hemisphere') === 'N' ? 'N' : 'S',
            east: number('a'),
            north: number('b'),
          })
        : { lat: number('a'), lng: number('b') };
    if (!p || !validPoint(p)) {
      setMessage(
        edit === 'utm'
          ? L(lang, {
              es: 'Revisa el huso, el hemisferio y los metros UTM.',
              en: 'Check the zone, hemisphere and UTM metres.',
              fr: 'Vérifiez le fuseau, l’hémisphère et les mètres UTM.',
              pt: 'Verifique o fuso, o hemisfério e os metros UTM.',
              de: 'Prüfen Sie Zone, Hemisphäre und UTM-Meter.',
              ar: 'تحقق من النطاق ونصف الكرة وأمتار UTM.',
              zh: '请检查 UTM 分带、半球及米制数值。',
            })
          : L(lang, {
              es: 'Latitud entre −90 y 90. Longitud entre −180 y 180.',
              en: 'Latitude −90 to 90. Longitude −180 to 180.',
              fr: 'Latitude entre −90 et 90. Longitude entre −180 et 180.',
              pt: 'Latitude entre −90 e 90. Longitude entre −180 e 180.',
              de: 'Breite −90 bis 90. Länge −180 bis 180.',
              ar: 'خط العرض بين −90 و90، وخط الطول بين −180 و180.',
              zh: '纬度须在 −90 至 90 之间，经度须在 −180 至 180 之间。',
            }),
      );
      return;
    }
    onLocate({ point: p, source: 'input' });
  }

  function download() {
    const blob = new Blob([JSON.stringify(asGeoJSON(value, activeProjection), null, 2)], {
      type: 'application/geo+json',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = (work?.id ?? 'harq-point') + '.geojson';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  async function loadFile(f: File) {
    try {
      if (f.size > 1_000_000) throw Error();
      const p = readPoint(JSON.parse(await f.text()));
      if (!p) throw Error();
      onLocate({ point: p, source: 'file' });
    } catch {
      setMessage(
        L(lang, {
          es: 'Se admite un punto GeoJSON WGS 84 de hasta 1 MB.',
          en: 'Use a WGS 84 GeoJSON Point up to 1 MB.',
          fr: 'Utilisez un point GeoJSON WGS 84 (max. 1 Mo).',
          pt: 'Utilize um ponto GeoJSON WGS 84 até 1 MB.',
          de: 'Verwenden Sie einen WGS-84-GeoJSON-Punkt bis 1 MB.',
          ar: 'يُقبل ملف نقطة GeoJSON بنظام WGS 84 حتى 1 ميغابايت.',
          zh: '仅支持不超过 1 MB 的 WGS 84 GeoJSON 点文件。',
        }),
      );
    }
  }

  function copyButton(id: string, text: string) {
    const title =
      L(lang, { es: 'Copiar', en: 'Copy', fr: 'Copier', pt: 'Copiar', de: 'Kopieren', ar: 'نسخ', zh: '复制' }) +
      ' ' +
      id;
    return (
      <button
        aria-label={title}
        title={title}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(id);
          } catch {
            setMessage(
              L(lang, {
                es: 'Selecciona los valores para copiarlos manualmente.',
                en: 'Select the values to copy them manually.',
                fr: 'Sélectionnez les valeurs pour les copier manuellement.',
                pt: 'Selecione os valores para copiar manualmente.',
                de: 'Wählen Sie die Werte zum manuellen Kopieren aus.',
                ar: 'حدد القيم لنسخها يدويًا.',
                zh: '请手动选中数值进行复制。',
              }),
            );
          }
        }}
      >
        {copied === id ? <Check size={15} /> : <Copy size={15} />}
      </button>
    );
  }

  return (
    <aside
      className="geo-panel"
      dir={rtl ? 'rtl' : 'ltr'}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        if (query) setQuery('');
        else if (edit) {
          setEdit(undefined);
          setMessage('');
        } else onClose();
      }}
    >
      <header>
        <Crosshair size={19} />
        <h2>{label} · SRC</h2>
        <button
          aria-label={L(lang, { es: 'Cerrar coordenadas', en: 'Close coordinates', fr: 'Fermer', pt: 'Fechar', de: 'Schließen', ar: 'إغلاق', zh: '关闭' })}
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </header>

      <div className="geo-search">
        <Search size={16} />
        <input
          placeholder={L(lang, {
            es: 'Busca una obra, ciudad o país',
            en: 'Find a work, city or country',
            fr: 'Rechercher une œuvre, ville ou pays',
            pt: 'Procurar obra, cidade ou país',
            de: 'Werk, Stadt oder Land suchen',
            ar: 'ابحث عن معلم أو مدينة أو بلد',
            zh: '搜索建筑、城市或国家',
          })}
          type="search"
          aria-label={L(lang, { es: 'Buscar obra', en: 'Find work', fr: 'Rechercher', pt: 'Procurar', de: 'Suchen', ar: 'بحث', zh: '搜索' })}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {term && (
          <div className="geo-results">
            {!results.length && (
              <p>
                {L(lang, { es: 'Sin coincidencias', en: 'No matches', fr: 'Aucun résultat', pt: 'Sem correspondências', de: 'Keine Treffer', ar: 'لا توجد نتائج', zh: '无匹配结果' })}
              </p>
            )}
            {results.map((w) => (
              <button key={w.id} onClick={() => onLocate({ point: { lat: w.lat, lng: w.lng }, work: w, source: 'catalog' })}>
                <span>{t(w.title, lang)}</span>
                <small>{t(w.city, lang)}</small>
              </button>
            ))}
          </div>
        )}
      </div>

      <p>
        {L(lang, {
          es: 'Pulsa en el globo para leer un punto. Los puntos dorados identifican las obras.',
          en: 'Click the globe to inspect a point. Gold dots identify works.',
          fr: 'Cliquez sur le globe pour lire un point. Les points dorés repèrent les œuvres.',
          pt: 'Clique no globo para ler um ponto. Os pontos dourados assinalam as obras.',
          de: 'Klicken Sie auf den Globus, um einen Punkt abzulesen. Goldene Punkte markieren Werke.',
          ar: 'انقر على الكرة الأرضية لقراءة إحداثيات أي نقطة. النقاط الذهبية تشير إلى المعالم.',
          zh: '点击地球仪即可读取任意点位坐标，金色标记代表收录建筑。',
        })}
      </p>

      <div className="geo-target">
        {work && <img src={work.image} alt="" />}
        <div>
          <strong>{name}</strong>
          {work && (
            <button onClick={() => onWork(work)}>
              {t(work.city, lang)} ·{' '}
              {L(lang, { es: 'Abrir ficha', en: 'Open record', fr: 'Ouvrir la fiche', pt: 'Abrir ficha', de: 'Akte öffnen', ar: 'فتح البطاقة', zh: '打开档案' })}{' '}
              <ArrowUpRight size={13} />
            </button>
          )}
        </div>
        <button
          title={L(lang, { es: 'Centrar en el punto', en: 'Centre on point', fr: 'Centrer sur le point', pt: 'Centrar no ponto', de: 'Auf Punkt zentrieren', ar: 'التوسيط على النقطة', zh: '居中定位' })}
          onClick={() => onLocate({ ...value })}
        >
          <LocateFixed size={18} />
        </button>
      </div>

      {/* WGS 84 + Multi-EPSG Projection Selector */}
      <div className="geo-card">
        <div className="geo-head">
          <b>WGS 84</b>
          <span>EPSG:4326</span>
          {copyButton('WGS 84', coords)}
        </div>
        <div className="geo-values" dir="ltr">
          <div>
            <small>{L(lang, { es: 'Latitud', en: 'Latitude', fr: 'Latitude', pt: 'Latitude', de: 'Breite', ar: 'خط العرض', zh: '纬度' })}</small>
            {point.lat.toFixed(6)}°
          </div>
          <div>
            <small>{L(lang, { es: 'Longitud', en: 'Longitude', fr: 'Longitude', pt: 'Longitude', de: 'Länge', ar: 'خط الطول', zh: '经度' })}</small>
            {point.lng.toFixed(6)}°
          </div>
        </div>
        <div className="geo-dms" dir="ltr">
          {formatDMS(point.lat, 'lat')} · {formatDMS(point.lng, 'lng')}
        </div>

        {/* Extended CRS Projection Tabs */}
        <div className="geo-crs-tabs" role="tablist" aria-label="EPSG">
          {availCrs.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeCrs === id}
              onClick={() => setCrs(id)}
            >
              {CRS_SHORT[id]}
            </button>
          ))}
        </div>

        {activeProjection ? (
          <>
            <div className="geo-head">
              <b>{activeProjection.label}</b>
              <span>{activeProjection.epsgCode}</span>
              {copyButton(
                activeProjection.epsgCode,
                `${activeProjection.epsgCode} ${activeProjection.xLabel} ${activeProjection.x.toFixed(2)} ${activeProjection.yLabel} ${activeProjection.y.toFixed(2)}`,
              )}
            </div>
            <div className="geo-values" dir="ltr">
              <div>
                <small>
                  {activeProjection.xLabel === 'E'
                    ? L(lang, { es: 'Este · m', en: 'Easting · m', fr: 'Est · m', pt: 'Este · m', de: 'Ostwert · m', ar: 'شرق · م', zh: '东坐标 · 米' })
                    : 'X · m'}
                </small>
                {activeProjection.x.toFixed(2)}
              </div>
              <div>
                <small>
                  {activeProjection.yLabel === 'N'
                    ? L(lang, { es: 'Norte · m', en: 'Northing · m', fr: 'Nord · m', pt: 'Norte · m', de: 'Nordwert · m', ar: 'شمال · م', zh: '北坐标 · 米' })
                    : 'Y · m'}
                </small>
                {activeProjection.y.toFixed(2)}
              </div>
            </div>
            <div className="geo-datum">{activeProjection.datum}</div>
          </>
        ) : (
          <p>
            {L(lang, {
              es: 'Fuera del ámbito UTM (80° S – 84° N).',
              en: 'Outside UTM coverage (80° S – 84° N).',
              fr: 'Hors zone UTM (80° S – 84° N).',
              pt: 'Fora do domínio UTM (80° S – 84° N).',
              de: 'Außerhalb des UTM-Bereichs (80° S – 84° N).',
              ar: 'خارج نطاق تغطية UTM (80° جنوبًا – 84° شمالًا).',
              zh: '超出 UTM 覆盖范围（80°S – 84°N）。',
            })}
          </p>
        )}
      </div>

      <p>
        {credit ? (
          <span className="block mb-1 font-medium">{credit.name}</span>
        ) : work ? (
          L(lang, {
            es: 'Referencia · Catálogo ARCHITOOL. ',
            en: 'Reference · ARCHITOOL catalog. ',
            fr: 'Référence · Catalogue ARCHITOOL. ',
            pt: 'Referência · Catálogo ARCHITOOL. ',
            de: 'Referenz · ARCHITOOL-Katalog. ',
            ar: 'المرجع · أرشيف ARCHITOOL. ',
            zh: '来源 · ARCHITOOL 档案库。',
          })
        ) : (
          ''
        )}
        {L(lang, {
          es: 'Precisión nominal de referencia arquitectónica.',
          en: 'Nominal architectural reference precision.',
          fr: 'Précision nominale de référence architecturale.',
          pt: 'Precisão nominal de referência arquitetónica.',
          de: 'Nominale architektonische Referenzgenauigkeit.',
          ar: 'دقة مرجعية معمارية قياسية.',
          zh: '建筑参考标称精度。',
        })}
      </p>

      {review && (
        <p className="geo-alert">
          {L(lang, {
            es: 'Revisar etiqueta original',
            en: 'Review original label',
            fr: 'Vérifier l’étiquette',
            pt: 'Rever etiqueta original',
            de: 'Ursprüngliche Angabe prüfen',
            ar: 'راجع التسمية الأصلية',
            zh: '请核对原始标注',
          })}{' '}
          · {work.coordinates}
        </p>
      )}

      <div className="geo-row">
        <button onClick={onCentre}>
          <Crosshair size={14} />
          {L(lang, { es: 'Usar centro', en: 'Use centre', fr: 'Centre', pt: 'Usar centro', de: 'Mitte', ar: 'استخدم المركز', zh: '取地图中心' })}
        </button>
        <button
          aria-expanded={!!edit}
          onClick={() => {
            setMessage('');
            setEdit(edit ? undefined : 'geo');
          }}
        >
          {edit
            ? L(lang, { es: 'Cancelar', en: 'Cancel', fr: 'Annuler', pt: 'Cancelar', de: 'Abbrechen', ar: 'إلغاء', zh: '取消' })
            : L(lang, { es: 'Introducir coordenadas', en: 'Enter coordinates', fr: 'Saisir coordonnées', pt: 'Inserir coordenadas', de: 'Koordinaten eingeben', ar: 'إدخال إحداثيات', zh: '输入坐标' })}
        </button>
      </div>

      {edit && (
        <form className="geo-fields" onSubmit={submit} key={edit}>
          <div className="geo-row">
            {(['geo', 'utm'] as const).map((mode) => (
              <button
                type="button"
                key={mode}
                aria-pressed={mode === edit}
                onClick={() => {
                  setEdit(mode);
                  setMessage('');
                }}
              >
                {mode === 'geo' ? 'WGS 84' : 'WGS 84 / UTM'}
              </button>
            ))}
          </div>
          {edit === 'utm' && (
            <div className="geo-row">
              <label>
                {L(lang, { es: 'Huso', en: 'Zone', fr: 'Fuseau', pt: 'Fuso', de: 'Zone', ar: 'النطاق', zh: '分带' })}
                <input name="zone" type="number" defaultValue={projected?.zone} min="1" max="60" required />
              </label>
              <label>
                {L(lang, { es: 'Hemisferio', en: 'Hemisphere', fr: 'Hémisphère', pt: 'Hemisfério', de: 'Hemisphäre', ar: 'نصف الكرة', zh: '半球' })}
                <select name="hemisphere" defaultValue={projected?.hemisphere}>
                  <option value="N">{L(lang, { es: 'Norte', en: 'North', fr: 'Nord', pt: 'Norte', de: 'Nord', ar: 'شمال', zh: '北半球' })}</option>
                  <option value="S">{L(lang, { es: 'Sur', en: 'South', fr: 'Sud', pt: 'Sul', de: 'Süd', ar: 'جنوب', zh: '南半球' })}</option>
                </select>
              </label>
            </div>
          )}
          <div className="geo-row">
            <label>
              {edit === 'geo'
                ? L(lang, { es: 'Latitud', en: 'Latitude', fr: 'Latitude', pt: 'Latitude', de: 'Breite', ar: 'خط العرض', zh: '纬度' })
                : L(lang, { es: 'Este (m)', en: 'Easting (m)', fr: 'Est (m)', pt: 'Este (m)', de: 'Ostwert (m)', ar: 'شرق (م)', zh: '东坐标 (米)' })}
              <input
                name="a"
                inputMode="decimal"
                defaultValue={edit === 'geo' ? point.lat.toFixed(7) : projected?.east.toFixed(3)}
                required
              />
            </label>
            <label>
              {edit === 'geo'
                ? L(lang, { es: 'Longitud', en: 'Longitude', fr: 'Longitude', pt: 'Longitude', de: 'Länge', ar: 'خط الطول', zh: '经度' })
                : L(lang, { es: 'Norte (m)', en: 'Northing (m)', fr: 'Nord (m)', pt: 'Norte (m)', de: 'Nordwert (m)', ar: 'شمال (م)', zh: '北坐标 (米)' })}
              <input
                name="b"
                inputMode="decimal"
                defaultValue={edit === 'geo' ? point.lng.toFixed(7) : projected?.north.toFixed(3)}
                required
              />
            </label>
          </div>
          <button className="geo-submit" type="submit">
            {L(lang, {
              es: 'Localizar y convertir',
              en: 'Locate and convert',
              fr: 'Localiser et convertir',
              pt: 'Localizar e converter',
              de: 'Lokalisieren & umrechnen',
              ar: 'تحديد وتحويل',
              zh: '定位并换算',
            })}
          </button>
        </form>
      )}

      {message && (
        <p className="geo-alert" role="alert">
          {message}
        </p>
      )}

      {projected && code && (
        <section>
          <h3>
            <Grid3X3 size={14} />
            {L(lang, {
              es: 'Cuadrícula local UTM',
              en: 'Local UTM grid',
              fr: 'Grille locale UTM',
              pt: 'Grelha local UTM',
              de: 'Lokales UTM-Gitter',
              ar: 'شبكة UTM المحلية',
              zh: '本地 UTM 网格',
            })}
          </h3>
          <div className="geo-row">
            {[0, 10, 100, 1000].map((distance) => (
              <button key={distance} aria-pressed={spacing === distance} onClick={() => onGrid(distance)}>
                {distance
                  ? distance === 1000
                    ? '1 km'
                    : distance + ' m'
                  : L(lang, { es: 'Ocultar', en: 'Hide', fr: 'Masquer', pt: 'Ocultar', de: 'Ausblenden', ar: 'إخفاء', zh: '隐藏' })}
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h3>GeoJSON · Point</h3>
        <div className="geo-row">
          <button onClick={() => file.current?.click()}>
            <Upload size={14} />
            {L(lang, { es: 'Importar', en: 'Import', fr: 'Importer', pt: 'Importar', de: 'Importieren', ar: 'استيراد', zh: '导入' })}
          </button>
          <button onClick={download}>
            <Download size={14} />
            {L(lang, { es: 'Exportar', en: 'Export', fr: 'Exporter', pt: 'Exportar', de: 'Exportieren', ar: 'تصدير', zh: '导出' })}
          </button>
        </div>
        <input
          hidden
          ref={file}
          type="file"
          accept=".geojson,.json"
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (selected) void loadFile(selected);
            e.target.value = '';
          }}
        />
      </section>
    </aside>
  );
}
