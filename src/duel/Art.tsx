import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { Settings, ChevronRight } from 'lucide-react'
import { chapters } from './bank'
import { masters, type Player } from './engine'
import { level, rank, type Profile } from './profile'
import { Sparks } from './fx'

export const icons = {
  energy: [50, 29, 66, 94], coin: [335, 36, 80, 81], ruby: [689, 36, 91, 83],
  rank: [871, 23, 91, 105], vs: [672, 271, 169, 169],
  banner: [0, 463, 1512, 393], wheel: [211, 911, 1090, 1090], center: [557, 1257, 398, 398],
  shield: [445, 2340, 126, 128], cannon: [609, 2340, 124, 128],
  spy: [774, 2340, 124, 127], gold: [939, 2340, 125, 127],
  cross: [204, 2130, 119, 115], chest: [975, 2140, 117, 103],
  flag: [99, 2531, 106, 98], book: [388, 2531, 124, 98], swords: [701, 2528, 108, 100],
  cup: [995, 2531, 131, 98], arm: [1309, 2529, 113, 100],
  head: [119, 257, 1275, 177], fort: [114, 762, 1285, 144],
  clock: [599, 1026, 99, 99], stone: [1020, 1501, 275, 119],
} as const
const faces = [[157, 573, 160, 160], [1197, 573, 160, 160], [120, 891, 120, 120],
  [1271, 891, 120, 120], [121, 1844, 118, 118], [1273, 1853, 114, 114]]
const seals = [[758, 901], [1060, 983], [1278, 1218], [997, 1496], [1188, 1832], [921, 2000],
  [591, 2000], [324, 1831], [514, 1494], [234, 1218], [625, 1253]]
export type Icon = keyof typeof icons
export type Panel = 'profile' | 'campaign' | 'album' | 'battle' | 'scores' | 'arsenal' | 'daily' | 'help' | 'card' | 'exit'

// Independent sprite windows use the original 1512 × 2688 coordinate systems.
function sprite([x, y, w, h]: readonly number[], second = false): CSSProperties {
  return {
    backgroundImage: 'url("./assets/duel/' + (second ? 'batalla' : 'reinos') + '.jpg")',
    backgroundSize: (151200 / w) + '% ' + (268800 / h) + '%',
    backgroundPosition: (x * 100 / (1512 - w) || 0) + '% ' + y * 100 / (2688 - h) + '%',
    aspectRatio: w + '/' + h,
  }
}
export function Art({ name }: { name: Icon }) {
  return <i aria-hidden className={'art a-' + name} style={sprite(icons[name], ['head','fort','clock','stone'].includes(name))}/>
}
export function Face({ player }: { player: Player }) {
  return <i aria-hidden className={'face rim' + player.frame} style={sprite(faces[player.avatar] || faces[0], player.avatar < 2)}/>
}
export const rival = (stage: number): Player => ({ name: masters[Math.floor(stage / 3)], avatar: 2 + Math.floor(stage / 3), frame: 0 })
export const hero = (p: Profile): Player => ({ name: p.name, avatar: p.avatar, frame: p.frame })

export function Versus({ players, self = 0, info, onClick }: {
  players: Player[]; self?: number; info: string[]; onClick?: () => void
}) {
  const contents = <>
    {[self, 1 - self].map((seat, side) => <span className="champion" key={seat}>
      <Face player={players[seat]}/>
      <span className="who"><b>{side ? players[seat].name : players[seat].name === 'Viajero' ? 'Tú' : players[seat].name}</b>
        <small>{info[side]}</small></span>
    </span>)}
    <Art name="vs"/>
  </>
  return onClick ? <button className="versus" onClick={onClick}>{contents}</button> : <div className="versus">{contents}</div>
}

export function Wheel({ chapter, spin, play, reduce }: { chapter: number; spin: boolean; play: () => void; reduce: boolean }) {
  const wheel = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; angle: number; rotation: number }>()
  function start(e: PointerEvent<HTMLDivElement>) {
    if (spin || !e.isPrimary || e.button !== 0) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = box.left + box.width/2, y = box.top + box.height/2
    drag.current = { x, y, angle: Math.atan2(e.clientY-y, e.clientX-x), rotation: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || !e.isPrimary) return
    const next = Math.atan2(e.clientY-d.y, e.clientX-d.x)
    const diff = next - d.angle
    d.rotation += Math.atan2(Math.sin(diff), Math.cos(diff)) * 180/Math.PI
    d.angle = next
    if (!reduce) wheel.current?.style.setProperty('--grab', d.rotation + 'deg')
  }
  function release(cancel = false) {
    const degrees = drag.current?.rotation || 0
    drag.current = undefined
    if (cancel || Math.abs(degrees) < 12) {
      wheel.current?.style.removeProperty('--grab')
      return
    }
    wheel.current?.style.setProperty('--laps', (Math.round(degrees / 360) + 5 * Math.sign(degrees)) * 360 + 'deg')
    play()
  }
  return <div className={'turntable' + (spin ? ' spinning' : '')}>
    <div className="rim" onPointerDown={start} onPointerMove={move} onPointerUp={() => release()} onPointerCancel={() => release(true)}>
      <div className="rotor" ref={wheel} style={{ '--target': -chapter * 360 / 11 + 'deg' } as CSSProperties}>
      <Art name="wheel"/>
      {seals.map(([x, y], i) => <i key={i} style={{
        ...sprite([x - 42, y - 42, 84, 84]),
        transform: 'rotate(' + i * 360 / 11 + 'deg) translateY(-640%) rotate(' + (-i * 360 / 11) + 'deg)',
      }}/>)}
    </div></div>
    {!reduce && <Sparks/>}
    <i className="pin"/><i className="spotlight"/>
    <button className="hub" disabled={spin} onClick={play} aria-label="Girar la ruleta"><Art name="center"/></button>
  </div>
}
const nav = [['flag', 'Campaña', 'campaign'], ['book', 'Álbum', 'album'], ['swords', 'Batalla', 'battle'],
  ['cup', 'Clasificación', 'scores'], ['arm', 'Arsenal', 'arsenal']] as const

export function Home({ p, open, play, spin, stage, daily, reduce, choose }: {
  p: Profile; open: (s: Panel) => void; play: () => void; spin: number; stage: number
  daily: boolean; reduce: boolean; choose: (stage: number) => void
}) {
  const vs = rival(stage)
  return <div className="home">
    <div className="hud">
      <button onClick={() => open('arsenal')} aria-label="Energía y monedas" className="wealth">
        <span><Art name="energy"/>{p.energy}/5</span>
        <span><Art name="coin"/>{p.coins.toLocaleString('es-ES')}</span>
        <span><Art name="ruby"/>{p.gems}</span>
      </button>
      <button onClick={() => open('profile')} aria-label="Perfil y ajustes" className="rank">
        <Art name="rank"/>
        <span><b>{rank(p.xp)} · Nv. {level(p.xp)}</b><meter min={0} max={400} value={p.xp % 400}/></span>
        <Settings/>
      </button>
    </div>
    <div className="lobby">
      <div className="matchup">
        <Versus players={[hero(p), vs]} info={[p.xp + ' XP', 'CPU · Fase ' + (stage + 1)]} onClick={() => open('battle')}/>
        <button className="plaque" onClick={() => open('battle')}>Campaña / Versus <ChevronRight size={13}/></button>
      </div>
      <div className="logo" role="img" aria-label="HARQ · Historia, arte, reinos y arquitectura"><Art name="banner"/></div>
    </div>
    <div className="wheel-area">
      {masters.map((name, i) => <button key={i} className={'master master-' + i + (Math.floor(stage / 3) === i ? ' selected' : '')} onClick={() => choose(i * 3)}>
        <Face player={rival(i * 3)}/>
        <span className="stars">{[0, 1, 2].map(n => <i key={n} className={p.stars[i * 3 + n] > 0 ? 'earned' : ''}>★</i>)}</span>
        <b>{name}</b>
      </button>)}
      <Wheel chapter={spin} spin={spin >= 0} play={play} reduce={reduce}/>
    </div>
    <div className="commands">
      {spin >= 0 ? <div className="spin-status" role="status">
        {!reduce && <span className="spin-track" aria-hidden>{chapters.map((c,i) => <i key={c} style={{animationDelay:i * 65 + 'ms'}}/>)}</span>}
        <span className="spinning-label">{chapters[spin]}</span>
      </div> : <>
        <button className="gold primary" onClick={play}><Art name="cross"/>¡Combatir!</button>
        <button className="gold chest" onClick={() => open('daily')}><Art name="chest"/><span>Desafío<br/>diario</span>{!daily && <i/>}</button>
      </>}
    </div>
    <div className="tools">
      {(['shield','cannon','spy','gold'] as const).map((icon,i) => <button key={i} aria-label={['Cómo jugar', 'Entrenar', 'Poderes tácticos', 'Tienda'][i]}
        onClick={() => open((['help','battle','help','arsenal'] as const)[i])}><Art name={icon}/></button>)}
    </div>
    <nav>{nav.map(([icon, text, sheet], i) => <button className={i === 0 ? 'active' : ''} key={sheet} onClick={() => open(sheet)}>
      <Art name={icon}/>{text}
    </button>)}</nav>
  </div>
}
