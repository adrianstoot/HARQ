import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Crosshair, Download, Grid3X3, LocateFixed, Search, Upload, X } from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { MAPPED_WORKS as WORKS } from '@/data/catalog';
import { t } from '@/data/translations';
import { asGeoJSON, epsg, formatDMS, fromUTM, labelStatus, pointSource, readNumber, readPoint, toUTM, validPoint, type Location } from '@/geo/coordinates';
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

export function GeoPanel({ value, label, spacing, lang, onLocate, onGrid, onCentre, onWork, onClose }: Props) {
  const { point, source, work } = value;
  const es = lang === 'es';
  const [query, setQuery] = useState('');
  const [edit, setEdit] = useState<'geo' | 'utm'>();
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const projected = toUTM(point);
  const code = projected && epsg(projected);
  const name = work ? t(work.title, lang) : source === 'centre' ? es ? 'Centro del mapa' : 'Map centre'
    : source === 'file' ? 'GeoJSON' : source === 'map' ? es ? 'Punto del mapa' : 'Map point' : es ? 'Coordenadas introducidas' : 'Entered point';
  const term = normalize(query);
  const results = term ? WORKS.filter(w => validPoint(w) &&
    normalize([t(w.title,lang),w.title.es,t(w.city,lang),t(w.country,lang),w.numberCode].join(' ')).includes(term)).slice(0,8) : [];
  const coords = point.lat.toFixed(6) + ', ' + point.lng.toFixed(6);
  const zone = projected ? projected.zone + projected.hemisphere : '';
  const review = work && labelStatus(work) === 'review';
  const credit = work && pointSource(work);

  useEffect(() => {
    setEdit(undefined); setQuery(''); setCopied(''); setMessage('');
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
    const p = edit === 'utm'
      ? fromUTM({ zone: number('zone'), hemisphere: data.get('hemisphere') === 'N' ? 'N' : 'S', east: number('a'), north: number('b') })
      : { lat: number('a'), lng: number('b') };
    if (!p || !validPoint(p)) {
      setMessage(edit === 'utm'
        ? es ? 'Revisa el huso, el hemisferio y los metros UTM.' : 'Check the zone, hemisphere and UTM metres.'
        : es ? 'Latitud entre −90 y 90. Longitud entre −180 y 180.' : 'Latitude −90 to 90. Longitude −180 to 180.');
      return;
    }
    onLocate({ point: p, source: 'input' });
  }

  function download() {
    const blob = new Blob([JSON.stringify(asGeoJSON(value), null, 2)], { type: 'application/geo+json' });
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
      setMessage(es ? 'Se admite un punto GeoJSON WGS 84 de hasta 1 MB.' : 'Use a WGS 84 GeoJSON Point up to 1 MB.');
    }
  }

  function copyButton(id: string, text: string) {
    const title = (es ? 'Copiar ' : 'Copy ') + id;
    return <button aria-label={title} title={title} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setCopied(id); }
      catch { setMessage(es ? 'Selecciona los valores para copiarlos manualmente.' : 'Select the values to copy them manually.'); }
    }}>{copied === id ? <Check size={15}/> : <Copy size={15}/>}</button>;
  }

  return (
    <aside className="geo-panel" aria-label={label} onKeyDown={e => {
      if (e.key !== 'Escape') return;
      if (query) setQuery('');
      else if (edit) { setEdit(undefined); setMessage(''); }
      else onClose();
    }}>
      <header><Crosshair size={19}/><h2>{label}</h2><button aria-label={es ? 'Cerrar coordenadas' : 'Close coordinates'} onClick={onClose}><X size={18}/></button></header>
      <div className="geo-search">
        <Search size={16}/>
        <input placeholder={es ? 'Busca una obra, ciudad o país' : 'Find a work, city or country'}
          type="search" aria-label={es ? 'Buscar obra' : 'Find work'} value={query} onChange={e => setQuery(e.target.value)}/>
        {term && <div className="geo-results">
          {!results.length && <p>{es ? 'Sin coincidencias' : 'No matches'}</p>}
          {results.map(w => <button key={w.id} onClick={() => onLocate({ point: {lat:w.lat,lng:w.lng}, work:w, source:'catalog' })}>
            <span>{t(w.title,lang)}</span><small>{t(w.city,lang)}</small>
          </button>)}
        </div>}
      </div>
      <p>{es ? 'Pulsa en el globo para leer un punto. Los puntos dorados identifican las obras.' : 'Click the globe to inspect a point. Gold dots identify works.'}</p>
      <div className="geo-target">
        {work && <img src={work.image} alt=""/>}
        <div>
          <strong>{name}</strong>
          {work && <button onClick={() => onWork(work)}>{t(work.city,lang)} · {es ? 'Abrir ficha' : 'Open record'} <ArrowUpRight size={13}/></button>}
        </div>
        <button title={es ? 'Centrar en el punto' : 'Centre on point'} onClick={() => onLocate({...value})}><LocateFixed size={18}/></button>
      </div>
      <div className="geo-card">
        <div className="geo-head"><b>WGS 84</b><span>EPSG:4326</span>{copyButton('WGS 84', coords)}</div>
        <div className="geo-values" dir="ltr">
          <div><small>{es ? 'Latitud' : 'Latitude'}</small>{point.lat.toFixed(6)}°</div>
          <div><small>{es ? 'Longitud' : 'Longitude'}</small>{point.lng.toFixed(6)}°</div>
        </div>
        <div className="geo-dms" dir="ltr">{formatDMS(point.lat,'lat')} · {formatDMS(point.lng,'lng')}</div>
        {projected ? <>
          <div className="geo-head"><b>UTM {zone}</b><span>{code}</span>
            {copyButton('UTM', code + ' E ' + projected.east.toFixed(2) + ' N ' + projected.north.toFixed(2))}</div>
          <div className="geo-values" dir="ltr">
            <div><small>{es ? 'Este' : 'Easting'} · m</small>{projected.east.toFixed(2)}</div>
            <div><small>{es ? 'Norte' : 'Northing'} · m</small>{projected.north.toFixed(2)}</div>
          </div>
        </> : <p>{es ? 'Fuera del ámbito UTM (80° S – 84° N).' : 'Outside UTM coverage (80° S – 84° N).'}</p>}
      </div>
      <p>{credit ? <a className="block underline underline-offset-2 mb-1" href={credit.url} target="_blank" rel="noreferrer">{credit.name} ↗</a>
        : work ? (es ? 'Fuente · Catálogo HARQ. ' : 'Source · HARQ catalog. ') : ''}
        {es ? 'La precisión de origen no está certificada.' : 'Source accuracy is not certified.'}</p>
      {review && <p className="geo-alert">{es ? 'Revisar la etiqueta original de la ficha' : 'Review original record label'} · {work.coordinates}</p>}
      <div className="geo-row">
        <button onClick={onCentre}><Crosshair size={14}/>{es ? 'Usar centro' : 'Use centre'}</button>
        <button aria-expanded={!!edit} onClick={() => {setMessage(''); setEdit(edit ? undefined : 'geo');}}>
          {edit ? es ? 'Cancelar' : 'Cancel' : es ? 'Introducir coordenadas' : 'Enter coordinates'}
        </button>
      </div>
      {edit && <form className="geo-fields" onSubmit={submit} key={edit}>
        <div className="geo-row">{(['geo','utm'] as const).map(mode =>
          <button type="button" key={mode} aria-pressed={mode===edit} onClick={() => {setEdit(mode); setMessage('');}}>
            {mode === 'geo' ? 'WGS 84' : 'WGS 84 / UTM'}
          </button>)}</div>
        {edit === 'utm' && <div className="geo-row">
          <label>{es ? 'Huso' : 'Zone'}<input name="zone" type="number" defaultValue={projected?.zone} min="1" max="60" required/></label>
          <label>{es ? 'Hemisferio' : 'Hemisphere'}<select name="hemisphere" defaultValue={projected?.hemisphere}>
            <option value="N">{es ? 'Norte' : 'North'}</option><option value="S">{es ? 'Sur' : 'South'}</option>
          </select></label>
        </div>}
        <div className="geo-row">
          <label>{edit==='geo' ? es?'Latitud':'Latitude' : es?'Este (m)':'Easting (m)'}
            <input name="a" inputMode="decimal" defaultValue={edit==='geo' ? point.lat.toFixed(7) : projected?.east.toFixed(3)} required/></label>
          <label>{edit==='geo' ? es?'Longitud':'Longitude' : es?'Norte (m)':'Northing (m)'}
            <input name="b" inputMode="decimal" defaultValue={edit==='geo' ? point.lng.toFixed(7) : projected?.north.toFixed(3)} required/></label>
        </div>
        <button className="geo-submit" type="submit">{es ? 'Localizar y convertir' : 'Locate and convert'}</button>
      </form>}
      {message && <p className="geo-alert" role="alert">{message}</p>}
      {projected && <section>
        <h3><Grid3X3 size={14}/>{es ? 'Cuadrícula local UTM' : 'Local UTM grid'}</h3>
        <div className="geo-row">{[0,10,100,1000].map(distance => (
          <button key={distance} aria-pressed={spacing===distance} onClick={() => onGrid(distance)}>
            {distance ? distance === 1000 ? '1 km' : distance + ' m' : es ? 'Ocultar' : 'Hide'}
          </button>
        ))}</div>
      </section>}
      <section>
        <h3>GeoJSON · Point</h3>
        <div className="geo-row">
          <button onClick={() => file.current?.click()}><Upload size={14}/>{es?'Importar':'Import'}</button>
          <button onClick={download}><Download size={14}/>{es?'Exportar':'Export'}</button>
        </div>
        <input hidden ref={file} type="file" accept=".geojson,.json" onChange={e => {
          const selected = e.target.files?.[0];
          if (selected) void loadFile(selected);
          e.target.value = '';
        }}/>
      </section>
    </aside>
  );
}
