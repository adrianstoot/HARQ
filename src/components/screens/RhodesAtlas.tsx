import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Compass, Footprints, MapPinned, Ship, View } from 'lucide-react';
import { Marker, type Map as Globe } from 'maplibre-gl';
import type { AppSettings } from '@/types/harq';
import { RHODES_ANCHOR, RHODES_CENTRE, RHODES_CRS, RHODES_GRID, RHODES_STOPS, locateRhodes, type LocalPoint } from '@/geo/rhodes';
import { RhodesTour } from './RhodesTour';
import './rhodesAtlas.css';

const images = [
  { id: 'puerto', es: 'Puerto', en: 'Harbour' },
  { id: 'helios', es: 'Coloso', en: 'Colossus' },
  { id: 'teatro', es: 'Teatro', en: 'Theatre' },
  { id: 'acropolis', es: 'Acrópolis', en: 'Acropolis' },
];
const imageUrl = (id: string) => import.meta.env.BASE_URL + 'assets/rodas/' + id + '.jpg';
type Visit = (vista: number) => void;

export function RhodesCard({ es, visit, onMap }: {es: boolean; visit: Visit; onMap: () => void}) {
  const [photo, setPhoto] = useState(images[0]);
  return <section className="rh-card">
    <div className="rh-card-art">
      <img key={photo.id} src={imageUrl(photo.id)} alt={es ? photo.es : photo.en} />
      <span>{es ? 'Rodas' : 'Rhodes'}</span>
      <small>{es ? 'Ciudad de Helios  ·  280 a. C.' : 'City of Helios  ·  280 BC'}</small>
    </div>
    <div className="rh-gallery">
      {images.map(img => <button key={img.id} type="button" aria-pressed={img === photo}
        onClick={() => setPhoto(img)}>{es ? img.es : img.en}</button>)}
    </div>
    <div className="rh-info">
      <button type="button" className="rh-primary" onClick={() => visit(3)} data-rhodes-walk>
        <Footprints size={16}/>{es ? 'Recorrer Rodas en 3D' : 'Walk through Rhodes in 3D'}<ArrowRight size={16}/>
      </button>
      <div className="rh-options">
        <button type="button" onClick={onMap} data-rhodes-map><MapPinned size={14}/>{es ? 'Ver ciudad' : 'City map'}</button>
        <button type="button" onClick={() => visit(0)}><Ship size={14}/>{es ? 'Llegada en barco' : 'Arrive by sea'}</button>
      </div>
      <p>{es ? 'En el cruce de las rutas del Egeo, los puertos de Rodas conectaban los talleres y el ágora con el Mediterráneo. El Coloso de bronce conmemoraba el fin del asedio de Demetrio.'
        : 'On the Aegean trade routes, the harbours of Rhodes linked its workshops and agora to the Mediterranean. The bronze Colossus commemorated the end of Demetrius’ siege.'}</p>
      <details>
        <summary><Compass size={13}/> Mandraki · WGS 84 / UTM 35N <ChevronDown size={12}/></summary>
        <div>
          <code>{RHODES_ANCHOR.lat.toFixed(4)}° N · {RHODES_ANCHOR.lng.toFixed(4)}° E<br/>
          {RHODES_CRS} · {Math.round(RHODES_GRID.east)} E · {Math.round(RHODES_GRID.north)} N</code>
          <p>{es ? 'El modelo se orienta hacia el noreste y toma el puerto de Mandraki como referencia. Se desconoce la posición exacta del Coloso.' :
            'The reconstruction faces northeast, anchored at Mandraki harbour. The exact site of the Colossus is unknown.'}</p>
          <a href="https://github.com/adrianstoot/rodas" target="_blank" rel="noreferrer">La ciudad de Helios ↗</a>
          <a href={import.meta.env.BASE_URL + 'rodas/CREDITOS.txt'} target="_blank" rel="noreferrer">{es ? 'Créditos del modelo' : 'Model credits'} ↗</a>
          <a href="https://www.worldhistory.org/Colossus_of_Rhodes/" target="_blank" rel="noreferrer">World History Encyclopedia ↗</a>
        </div>
      </details>
      <small>{es ? 'Reconstrucción artística · Ubicación hipotética' : 'Artistic reconstruction · Hypothetical site'}</small>
    </div>
  </section>;
}

export function focusRhodes(map: Globe, dossier: boolean, reduced?: boolean) {
  const {clientWidth: width, clientHeight: height} = map.getContainer();
  const narrow = width <= 960;
  const room = Math.min(width - (dossier && !narrow ? 350 : 30), height * (narrow && dossier ? .66 : 1));
  map.flyTo({
    center: RHODES_CENTRE, zoom: Math.min(16.9, Math.max(14.8, 15.94 + Math.log2(room / 675))),
    pitch: 48, bearing: -150, duration: reduced ? 0 : 1550,
    offset: dossier ? (narrow ? [0, -height * .12] : [-160, 12]) : [0, 0],
  });
}

type AtlasProps = {
  map: Globe | null;
  settings: AppSettings;
  closeUp: boolean;
  drawIsland: boolean;
  showControls: boolean;
  onInfo: () => void;
  onChoose: () => void;
  tour: number | null;
  setTour: (vista: number | null) => void;
};

// The lightweight model, the geographic pins and the heavy walking scene have
// independent lifetimes. Orbiting the world never downloads the game.
export function RhodesAtlas({map, settings, closeUp, drawIsland, showControls, onInfo, onChoose, tour, setTour}: AtlasProps) {
  const es = settings.lang === 'es';
  const [vista, setVista] = useState(3);
  const [last, setLast] = useState<LocalPoint>();
  const [modelError, setModelError] = useState(false);
  const selected = RHODES_STOPS.find(s => s.vista === vista);
  const heights = useRef(new Map<HTMLElement, LocalPoint>());
  const walkButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!map || !drawIsland) return;
    let active = true;
    setModelError(false);
    import('./rhodesModel').then(({rhodesModel}) => {
      if (active) map.addLayer(rhodesModel(map, heights.current, () => setModelError(true)));
    }).catch(() => { if (active) setModelError(true); });
    return () => {
      active = false;
      if (!map.getStyle()) return;
      if (map.getLayer('awg-rhodes-model')) map.removeLayer('awg-rhodes-model');
    };
  }, [map, drawIsland]);

  function choose(id: number) {
    setVista(id);
    onChoose();
    const stop = RHODES_STOPS.find(s => s.vista === id);
    if (!map) return;
    if (!stop) return focusRhodes(map, false, settings.reduceMotion);
    map.easeTo({center: stop.point, zoom: 17.45, pitch: 50, offset: [0, 32], duration: settings.reduceMotion ? 0 : 700});
  }

  useEffect(() => {
    if (!map || !closeUp) return;
    const markers = RHODES_STOPS.map(stop => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'rh-pin';
      pin.dataset.rhodesStop = String(stop.vista);
      pin.setAttribute('aria-pressed', String(vista === stop.vista));
      pin.title = es ? stop.es : stop.en;
      pin.setAttribute('aria-label', pin.title);
      const label = document.createElement('span');
      label.textContent = pin.title;
      pin.append(label);
      heights.current.set(pin, stop);
      pin.onclick = e => { e.stopPropagation(); choose(stop.vista); };
      return new Marker({element:pin, anchor:'bottom'}).setLngLat(stop.point).addTo(map);
    });
    const pos = last && locateRhodes(last);
    if (pos && last) {
      const player = document.createElement('div');
      player.className = 'rh-last';
      player.title = es ? 'Última posición' : 'Last position';
      heights.current.set(player, last);
      markers.push(new Marker({element:player}).setLngLat(pos).addTo(map));
    }
    map.triggerRepaint();
    return () => { heights.current.clear(); markers.forEach(m => m.remove()); };
  }, [map, closeUp, es, vista, last, settings.reduceMotion]);

  const leave = (pos?: LocalPoint) => {
    setTour(null);
    const point = pos && locateRhodes(pos);
    if (pos && point && Math.abs(pos.x) <= 360 && pos.z >= -480 && pos.z <= 310 && (pos.y ?? 0) < 100) {
      setLast(pos);
      const distance = (s: LocalPoint) => Math.hypot(s.x - pos.x, s.z - pos.z);
      const nearest = RHODES_STOPS.reduce((a,b) => distance(a) < distance(b) ? a : b);
      setVista(distance(nearest) < 95 ? nearest.vista : 2);
      map?.easeTo({center: point, zoom: 16.95, pitch: 46, duration:settings.reduceMotion ? 0 : 650});
    } else if (map) {
      setLast(undefined);
      setVista(2);
      focusRhodes(map, false, settings.reduceMotion);
    }
    requestAnimationFrame(() => walkButton.current?.focus({preventScroll:true}));
  };

  return <>
    {closeUp && showControls && <div className="rh-dock">
      <button type="button" className="rh-city" onClick={onInfo} aria-label={es ? 'Ficha de Rodas' : 'Rhodes record'}>
        <Compass size={20}/><span>{es ? 'Rodas' : 'Rhodes'}<small>{es ? 'Ficha de ciudad' : 'City record'}</small></span>
      </button>
      <label className="rh-select">
        <small>{es ? 'Destino' : 'Destination'}</small>
        <strong>{selected ? (es ? selected.es : selected.en) : (es ? 'Vista aérea' : 'Aerial view')}</strong><ChevronDown size={14}/>
        <select value={vista} aria-label={es ? 'Elegir destino' : 'Choose destination'} onChange={e => choose(Number(e.target.value))}>
          <option value="2">{es ? 'Vista aérea' : 'Aerial view'}</option>
          {RHODES_STOPS.map(s => <option value={s.vista} key={s.vista}>{es ? s.es : s.en}</option>)}
        </select>
      </label>
      <button type="button" className="rh-primary" ref={walkButton} onClick={() => setTour(vista)} data-rhodes-enter>
        {selected ? <Footprints size={16}/> : <View size={16}/>}{es ? 'Recorrer 3D' : 'Tour in 3D'}
      </button>
      <span className="rh-caption" role="status">{modelError ? (es ? 'Maqueta no disponible · Recorrido independiente' : 'Preview unavailable · Tour available separately')
        : (last ? (es ? '● Última posición   ·   ' : '● Last position   ·   ') : '') + (es ? 'Reconstrucción hipotética' : 'Hypothetical reconstruction') + '  ·  UTM 35N'}</span>
    </div>}
    {tour !== null && <RhodesTour lang={settings.lang} reduceMotion={settings.reduceMotion} soundEnabled={settings.soundEnabled} vista={tour} onExit={leave}/>}
  </>;
}
