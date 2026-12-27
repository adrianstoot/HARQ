import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ChevronRight, Lock, Share2, X } from 'lucide-react'
import atlas from 'virtual:duel-atlas'
import { PhotoCredit } from '../components/ui/PhotoCredit'
import { chapters, clues } from './bank'
import { Art, Face, hero, rival } from './Art'
import { modeName, Photograph } from './Battle'
import { cards, masters, type Player } from './engine'
import { CHARGE, costs, dayKey, frames, level, rank, type Profile } from './profile'
import { leaderboard, shareText, type Leader, type Session } from './network'

type ProfileProps = { p: Profile; update: (patch: Partial<Profile>) => void }
export function Sheet({ title, back, close, children }: { title: string; back?: boolean; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close() }}
    onClick={e => { if (e.target === e.currentTarget) close() }}>
    <article>
      <header><h2>{title}</h2><button aria-label={back ? 'Volver' : 'Cerrar'} onClick={close}>{back ? <ArrowLeft/> : <X/>}</button></header>
      <div className="body">{children}</div>
    </article>
  </dialog>
}
export function SettingsPanel({p, update, help}: ProfileProps & {help: () => void}) {
  const [name, setName] = useState(p.name)
  return <>
    <div className="portraits">{[0,1,2,3,4,5].map(avatar => <button key={avatar} aria-label={'Retrato ' + (avatar+1)} aria-pressed={p.avatar === avatar} onClick={() => update({avatar})}>
      <Face player={{...p, avatar}}/></button>)}</div>
    <div className="row"><input aria-label="Nombre" value={name} onChange={e => setName(e.target.value)} maxLength={14}/>
      <button className="metal" disabled={!name.trim() || name.trim() === p.name} onClick={() => update({ name: name.trim() })}>Guardar</button></div>
    <h3>{rank(p.xp)} · Nivel {level(p.xp)}</h3>
    <p>{p.xp} XP · Faltan {400 - p.xp % 400} XP para el siguiente nivel</p>
    <p>{p.wins} victorias en {p.played} duelos · {Math.round(100*p.right/Math.max(1,p.answered))}% de aciertos</p>
    {([['sound','Sonido'], ['haptic','Vibración'], ['reduced','Reducir movimiento']] as const).map(([id,label]) =>
      <label className="setting" key={id}>{label}<input type="checkbox" checked={p[id]} onChange={() => update({[id]: !p[id]})}/></label>)}
    <button className="gold" onClick={help}>Cómo jugar</button>
    <a className="metal" href="./index.html#/inicio">Volver al atlas HARQ</a>
  </>
}

export function Guide() {
  return <>
    <p>Gira la ruleta para empezar. Son cinco preguntas de 15 segundos. El primer sector lo marca la flecha. Gana quien consiga más puntos.</p>
    <p>Cada acierto vale 100 puntos. Suma hasta 50 por rapidez y 10 por cada acierto consecutivo anterior. El sector dorado duplica los puntos.</p>
    <h3>Un uso por poder y duelo</h3>
    <p className="explain"><Art name="spy"/>Espía descarta una respuesta incorrecta.</p>
    <p className="explain"><Art name="cannon"/>Trabuquete duplica el valor del próximo acierto de esta ronda. En el sector doble vale ×4.</p>
    <p className="explain"><Art name="shield"/>Escudo añade ocho segundos al reloj. El extra de rapidez termina a los quince segundos.</p>
    <h3>Conquista los cuatro reinos</h3>
    <p>Vence en cada fase para avanzar. Pierdes una energía por derrota en campaña y recuperas una cada 12 minutos. Entrenar y jugar con amigos es gratis.</p>
    <p>Los aciertos añaden obras al álbum. Ganas un rubí por fase superada por primera vez y por cada nuevo nivel. El progreso se guarda en este dispositivo.</p>
  </>
}
export function Campaign({p, select, focus}: {p: Profile; select: (stage: number) => void; focus: number}) {
  return <><p>Vence al rival para avanzar. Consigue tres estrellas con cinco aciertos y una victoria.</p>
    {masters.map((name,i) => <div key={i} className={'domain' + (i === Math.floor(focus / 3) ? ' current' : '')}>
      <Face player={rival(i*3)}/>
      <div><h3>{name} · {['Antigüedad', 'Fortificaciones', 'Corte real', 'Vanguardia'][i]}</h3>
        <div className="row">{[0,1,2].map(n => {
          const s = i*3+n
          return <button key={s} disabled={p.stage < s} className={p.stage === s ? 'gold' : 'metal'} onClick={() => select(s)}>
            {p.stage < s ? <Lock size={15}/> : <span>{s+1} {'★'.repeat(p.stars[s])}</span>}</button>
        })}</div>
      </div>
    </div>)}</>
}
export function Treasury({p, update}: ProfileProps) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const seconds = Math.max(0, Math.ceil((p.since + CHARGE - now)/1000))
  function equip(frame: number) {
    if (p.owned.includes(frame)) return update({frame})
    const payment = frame === 3 ? 'gems' : 'coins'
    if (p[payment] >= costs[frame]) update({ frame, owned: [...p.owned, frame], [payment]: p[payment] - costs[frame] })
  }
  return <>
    <div className="prizes"><span><Art name="energy"/>{p.energy}/5</span><span><Art name="coin"/>{p.coins}</span><span><Art name="ruby"/>{p.gems}</span></div>
    {p.energy < 5 && <><p>Próxima energía en {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</p>
      <button className="gold" disabled={p.coins < 60} onClick={() => update({ energy: p.energy+1, coins: p.coins-60 })}>+1 energía · 60 monedas</button></>}
    <h3>Marcos de retrato</h3>
    <p>Personaliza tu escudo. Los tres poderes son gratuitos e iguales para ambos jugadores.</p>
    {frames.map((name, i) => <div key={i} className="item">
      <Face player={{ ...hero(p), frame: i }}/><b>{name}</b>
      <button className="metal" onClick={() => equip(i)} disabled={p.frame === i || (!p.owned.includes(i) && (i === 3 ? p.gems : p.coins) < costs[i])}>
        {p.frame === i ? 'Equipado' : p.owned.includes(i) ? 'Equipar' : <>{costs[i]} <Art name={i === 3 ? 'ruby' : 'coin'}/></>}
      </button>
    </div>)}
  </>
}

export function Album({p, select}: {p: Profile; select: (id: string) => void}) {
  return <>
    <h3>{p.album.length} de {Object.keys(cards).length} obras</h3>
    <p>Acierta una pregunta para descubrir la ficha de su obra.</p>
    {clues.map((chapter, i) => <div key={i}>
      <h3>{chapters[i]}</h3>
      <div className="album">{chapter.map(([id, name]) =>
        p.album.includes(id) ? <button key={id} onClick={() => select(id)}><Photograph id={id}/>{name}</button>
          : <div key={id}><Lock size={17}/></div>)}</div>
    </div>)}
  </>
}
export function RecordCard({id}: {id: string}) {
  const entry = atlas[id]
  return <div className="record">
    <Photograph id={id}/>
    <PhotoCredit workId={id} src={entry.image}/>
    <h3>{entry.city} · {entry.country}</h3>
    <p>{entry.date}</p><p>{entry.text}</p>
    <a className="gold" href={'./index.html#/obra/'+id}>Abrir ficha HARQ <ChevronRight/></a>
  </div>
}
export function Scores({p}: {p: Profile}) {
  const [online, setOnline] = useState(false)
  const [board, setBoard] = useState<Leader[] | null>()
  useEffect(() => {
    if (online) void leaderboard().then(setBoard).catch(() => setBoard(null))
  }, [online])
  const entries = [...p.entries].sort((a,b) => b.score-a.score)
  const data = online ? board : entries
  return <>
    <div className="row"><button className={!online ? 'gold' : 'metal'} onClick={() => setOnline(false)}>Mis duelos</button>
      <button className={online ? 'gold' : 'metal'} onClick={() => setOnline(true)}>En línea</button></div>
    <p>{online ? 'Mejores victorias y empates desde que se inició el servidor.' : 'Tus últimas 60 partidas en este dispositivo. Récord de ' + p.best + ' puntos.'}</p>
    {!data ? <p>{board === null ? 'No hay conexión con el servidor de duelos.' : 'Buscando duelos…'}</p> : !data.length ? <p>Aún no hay resultados.</p> :
      data.map((e, i) => <div key={i} className="item"><strong>{i+1}</strong><Face player={e}/><b>{e.name}
        {!online && <small>{modeName[entries[i].mode]} · {entries[i].correct}/5</small>}</b><strong>{e.score}</strong></div>)}
  </>
}

export function Lobby({ connect, solo, busy, initialCode, challenge }: {
  connect: (op: 'host' | 'join' | 'quick', code?: string) => void
  solo: (mode: 'challenge' | 'practice', focus?: number) => void
  busy: boolean; initialCode: string; challenge?: Player
}) {
  const [code, setCode] = useState(initialCode)
  const [focus, setFocus] = useState(-1)
  return <>
    <h3>Duelo en tiempo real</h3>
    <p>Dos móviles, las mismas cinco preguntas. Ambos debéis estar conectados al mismo servidor de HARQ.</p>
    <div className="row"><input placeholder="Código de sala" inputMode="numeric" aria-label="Código de sala" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g,''))}/>
      <button className="metal" disabled={busy || code.length !== 6} onClick={() => connect('join',code)}>Unirme</button></div>
    <button className="gold" disabled={busy} onClick={() => connect('quick')}>Buscar rival</button>
    <button className="metal" disabled={busy} onClick={() => connect('host')}>Crear sala privada</button>
    <h3>Reto por enlace</h3>
    <p>{challenge ? 'Compite contra la partida grabada de ' + challenge.name + '.' : 'Juega contra la CPU y comparte tu partida para que un amigo intente superarte cuando quiera.'}</p>
    <button className="metal" disabled={busy} onClick={() => solo('challenge')}>{challenge ? 'Aceptar reto' : 'Jugar y crear reto'}</button>
    <h3>Entrenamiento libre</h3>
    <select aria-label="Categoría de entrenamiento" value={focus} onChange={e => setFocus(Number(e.target.value))}>
      <option value={-1}>Todas las categorías</option>{chapters.map((c,i) => <option key={i} value={i}>{c}</option>)}
    </select>
    <button className="metal" disabled={busy} onClick={() => solo('practice',focus)}>Entrenar sin gastar energía</button>
  </>
}

export function Waiting({session, offline, notify, quit}: {session: Session; offline: boolean; notify: (message: string) => void; quit: () => void}) {
  const url = new URL('duelo.html', location.href)
  url.searchParams.set('sala',session.code)
  return <div className="waiting">
    <Art name="swords"/>
    <h2>{offline ? 'Reconectando…' : session.quick ? 'Buscando rival…' : 'Esperando al rival'}</h2>
    <p>Introduce este código en Batalla desde el segundo móvil</p>
    <strong>{session.code}</strong>
    <button className="gold" onClick={() => shareText('Duelo de Reinos · Sala '+session.code, url.href, notify)}><Share2/> Invitar</button>
    <button className="metal" onClick={quit}>Cancelar</button>
  </div>
}
export function Daily({p, play}: {p: Profile; play: () => void}) {
  const unlocked = dayKey() === p.daily
  return <div className="daily">
    <Art name="chest"/>
    <h3>{unlocked ? 'Cofre conseguido' : 'Acierta tres de cinco'}</h3>
    <p>{unlocked ? 'Vuelve mañana para mantener tu racha.' : 'Tienes hasta medianoche. Todos juegan las mismas preguntas. Puedes volver a intentarlo.'}</p>
    <div className="prizes"><span><Art name="coin"/>150</span><span><Art name="ruby"/>1</span></div>
    <p>Racha diaria · {p.streak} {p.streak === 1 ? 'día' : 'días'}</p>
    {!unlocked && <button className="gold" onClick={play}>Jugar el desafío</button>}
  </div>
}
