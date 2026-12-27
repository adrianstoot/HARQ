import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource-variable/manrope/index.css'
import atlas from 'virtual:duel-atlas'
import { Home, hero, rival, type Panel } from './Art'
import { Battle, Results } from './Battle'
import { Album, Campaign, Daily, Guide, Lobby, RecordCard, Scores, SettingsPanel, Sheet, Treasury, Waiting } from './Panels'
import { act, advance, cards, deadline, done, makeDeck, newMatch, result, ROUNDS, tick, view, type Action, type Match, type Mode, type Player } from './engine'
import { award, dayKey, loadProfile, recharge, STORAGE, type Profile } from './profile'
import { shareText, useRoom } from './network'
import { fx } from './fx'
import './game.css'

const params = new URLSearchParams(location.search)
const inviteCode = params.get('sala')?.match(/^\d{6}$/)?.[0] ?? ''
const labels: Record<Panel, string> = {
  profile: 'Perfil y ajustes', campaign: 'Campaña', battle: 'Batalla', scores: 'Clasificación',
  daily: 'Desafío diario', arsenal: 'Arsenal', help: 'Cómo jugar', exit: 'Salir del duelo', album: 'Colecciones',
  card: 'Ficha de obra',
}
function readChallenge() {
  const seed = Number(params.get('reto'))
  const replay = params.get('turnos')?.split(',').map(item => {
    const [picked, points] = item.split('.').map(Number)
    return {picked, points}
  })
  if (!seed || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff || replay?.length !== ROUNDS ||
      !replay.every(r => Number.isInteger(r.picked) && [-2,0,1,2,3].includes(r.picked) &&
        Number.isInteger(r.points) && r.points >= 0 && r.points <= 760)) return
  const player: Player = { name: params.get('rival')?.slice(0,14) || 'Rival', avatar: 1, frame: 0 }
  return {seed, replay, player}
}
const challenge = readChallenge()
const localKey = 'harq.duel.active.v1'
function resumeLocal(): Match | null {
  try {
    if (inviteCode || challenge) return null
    const m: Match = JSON.parse(sessionStorage.getItem(localKey) || 'null')
    if (!m || done(m) || m.mode === 'online' || m.day !== dayKey() ||
      m.deck.length !== ROUNDS || m.deck.some(q => q.choices.some(id => !atlas[id]))) return null
    tick(m, Date.now())
    return m
  } catch { return null }
}

function Game() {
  const [p, setProfile] = useState(loadProfile)
  const [panel, setPanel] = useState<Panel | null>(inviteCode || challenge ? 'battle' : null)
  const [focus, setFocus] = useState(p.stage)
  const [local, setLocal] = useState<Match | null>(resumeLocal)
  const [stage, setStage] = useState(local?.mode === 'campaign' ? local.stage : p.stage)
  const [record, setRecord] = useState('')
  const [spin, setSpin] = useState(-1)
  const [now, setNow] = useState(Date.now)
  const [message, setMessage] = useState('')
  const [reward, setReward] = useState<ReturnType<typeof award>>()
  const [results, setResults] = useState(false)
  const [volatile, setVolatile] = useState(false)
  const room = useRoom(setMessage)
  const m = room.game || (local && view(local))
  const reduce = p.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches
  const ready = useRef(false)
  const answered = useRef('')
  const lastTick = useRef('')
  const update = (patch: Partial<Profile>) => setProfile(old => ({ ...old, ...patch }))
  const open = (s: Panel) => { if (spin < 0) setPanel(s) }

  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify(p)) } catch { setVolatile(true) }
  }, [p])
  useEffect(() => {
    try {
      if (local && !done(local)) sessionStorage.setItem(localKey, JSON.stringify(local))
      else sessionStorage.removeItem(localKey)
    } catch { /* The game can still run when session storage is disabled. */ }
  }, [local, m?.history.length, m?.next])
  useEffect(() => {
    const refresh = () => { setProfile(old => recharge(old, Date.now())); setNow(Date.now()) }
    const timer = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    new Image().src = './assets/duel/batalla.jpg'
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(''), 4300)
    return () => clearTimeout(t)
  }, [message])
  useEffect(() => {
    if (!m || results || (m.next && m.mode !== 'online')) return
    const clock = () => {
      const t = Date.now()
      if (local) tick(local, t)
      setNow(t)
    }
    clock()
    const timer = setInterval(clock, 90)
    return () => clearInterval(timer)
  }, [local, m?.id, m?.next, results])
  const serverNow = now + (room.game ? room.offset.current : 0)
  useEffect(() => {
    if (!m || results) return
    const id = m.id + '-' + m.history.length
    if (m.next && id !== answered.current) {
      answered.current = id
      fx(p, m.earned[m.seat] ? 'right' : 'wrong')
    }
    if (!m.next && !done(m)) {
      const left = Math.ceil((deadline(m, m.seat) - serverNow)/1000)
      if (left > 0 && left <= 3 && lastTick.current !== id + left && m.picked[m.seat] === -1) {
        lastTick.current = id + left
        fx(p,'tick')
      }
    }
    if (done(m) && !reward) {
      const gain = award(p, m)
      setReward(gain)
      setProfile(gain.next)
      if (m.quit !== -1) { setResults(true); setPanel(null) }
    }
  }, [m, results, serverNow, reward, p])
  useEffect(() => {
    if (room.session) setPanel(null)
  }, [room.session])
  function home() {
    if (room.session || room.busy) room.clear(true)
    setStage(p.stage)
    setLocal(null)
    setReward(undefined)
    setResults(false)
    setPanel(null)
    setSpin(-1)
    ready.current = false
  }
  async function play(mode: Exclude<Mode, 'online'>, category = -1, phase = stage) {
    if (spin >= 0 || ready.current || room.busy) return
    if (mode === 'campaign' && !p.energy) { setPanel('arsenal'); return }
    if (mode === 'daily' && dayKey() === p.daily) { setPanel('daily'); return }
    home()
    ready.current = true
    setStage(phase)
    const day = dayKey()
    const daily = mode === 'daily'
    const replay = mode === 'challenge' ? challenge : undefined
    const seed = daily ? Number(day) : replay?.seed ?? (Math.floor(Math.random()*0xfffffffe) + 1)
    const deck = makeDeck(seed, category, daily || mode === 'challenge' ? [] : p.recent, !p.played && mode === 'campaign')
    const match = newMatch(day + '-' + Date.now() + '-' + seed, mode, seed,
      [hero(p), replay?.player ?? rival(daily ? 5 : phase)], 0, daily ? 5 : phase, day, deck)
    match.replay = replay?.replay
    setSpin(deck[0].chapter)
    fx(p,'start')
    const delay = (duration: number) => new Promise(resolve => setTimeout(resolve, duration))
    if (!reduce) for (const ms of [120,215,320,440,580,740,930,1160,1440,1780,2250]) {
      setTimeout(() => { if (ready.current) fx(p,'tick') }, ms)
    }
    const load = (id: string) => {
      const image = new Image()
      image.src = atlas[id].image
      return image.decode().catch(() => undefined)
    }
    const photos = Promise.all(deck[0].choices.map(load))
    await Promise.all([delay(reduce ? 350 : 3150), Promise.race([photos, delay(4800)])])
    ready.current = false
    match.start = Date.now()
    setNow(match.start)
    setSpin(-1)
    setLocal(match)
    setPanel(null)
    fx(p,'start')
  }
  useEffect(() => {
    if (!local) return
    const next = local.deck[local.history.length + (local.next ? 0 : 1)]
    next?.choices.forEach(id => { new Image().src = atlas[id].image })
  }, [local, m?.history.length, m?.next])

  function submit(a: Action) {
    if (a.type === 'power') fx(p,'power')
    if (room.game) void room.send(a)
    else if (local && act(local, 0, a, Date.now())) {
      setLocal({ ...local })
      setNow(Date.now())
    }
  }
  function next() {
    if (!m) return
    if (done(m)) {
      if (result(m,m.seat) > 0) fx(p,'win')
      setResults(true)
    } else if (local) {
      advance(local, Date.now())
      setLocal({ ...local })
      setNow(Date.now())
    }
  }
  function repeat() {
    if (!m) return
    if (m.mode === 'online') { home(); open('battle'); return }
    if (m.mode === 'daily' && dayKey() === p.daily) { home(); open('daily'); return }
    const chapter = local?.deck.every(q => q.chapter === local.deck[0].chapter) ? local.deck[0].chapter : -1
    const phase = m.mode === 'campaign' && result(m,m.seat) === 1 ? Math.min(11, stage+1) : stage
    if (m.mode === 'campaign' && !p.energy) { home(); open('arsenal'); return }
    void play(m.mode, chapter, phase)
  }
  function share() {
    if (!m) return
    const link = new URL('duelo.html', location.href)
    if (local?.mode === 'challenge') {
      link.searchParams.set('reto',String(local.seed))
      link.searchParams.set('rival',p.name)
      link.searchParams.set('turnos',local.history.map(h => h.picked[0] + '.' + h.earned[0]).join(','))
    }
    shareText('He conseguido ' + m.score[m.seat] + ' puntos en HARQ. ¿Puedes superarme?',link.href,setMessage)
  }

  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key !== 'Escape' || panel || spin !== -1) return
      if (results || room.session && !m) home()
      else if (m) setPanel('exit')
      else setPanel('profile')
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  })
  const card = (id: string) => { setRecord(id); open('card') }
  function close() {
    if (panel === 'card' && !results) setPanel('album')
    else { if (room.busy && !room.session) room.clear(); setPanel(null) }
  }
  function content() {
    switch (panel) {
      case 'profile': return <SettingsPanel p={p} update={update} help={() => open('help')}/>
      case 'campaign': return <Campaign p={p} focus={focus} select={s => void play('campaign',-1,s)}/>
      case 'album': return <Album p={p} select={card}/>
      case 'card': return <RecordCard id={record}/>
      case 'daily': return <Daily p={p} play={() => void play('daily')}/>
      case 'arsenal': return <Treasury p={p} update={update}/>
      case 'help': return <><Guide/><button className="gold" onClick={close}>Entendido</button></>
      case 'battle': return <Lobby busy={room.busy} initialCode={inviteCode} challenge={challenge?.player}
        connect={(op,code) => void room.connect(op, hero(p), code)} solo={play}/>
      case 'scores': return <Scores p={p}/>
      case 'exit': return <><p>El reloj sigue en marcha. {room.game ? 'Si abandonas, gana el rival.' : 'Si sales, perderás el progreso de esta partida.'}</p>
        <button className="gold" onClick={close}>Seguir jugando</button><button className="metal" onClick={home}>Abandonar</button></>
    }
  }
  return <main className={reduce ? 'still' : ''} onPointerDown={e => {
    if ((e.target as Element).closest('button:enabled')) fx(p, 'tap')
  }}>
    {m ? results && reward ? <Results m={m} reduce={reduce} reward={reward} home={home} repeat={repeat} card={card} share={share}/>
      : <Battle m={m} now={serverNow} action={submit} next={next} exit={() => done(m) ? next() : open('exit')}
        reduce={reduce} sound={p.sound} toggleSound={() => update({sound:!p.sound})} pending={room.busy} reconnecting={room.offline}/>
      : room.session ? <Waiting session={room.session} notify={setMessage} quit={home} offline={room.offline}/>
      : <Home p={p} stage={stage} reduce={reduce} daily={dayKey() === p.daily} spin={spin} open={open}
        choose={i => { setFocus(i); open('campaign') }} play={() => void play('campaign')}/>}
    {panel && <Sheet key={panel} title={panel === 'card' ? cards[record] : labels[panel]} close={close} back={panel === 'card'}>
      {content()}
      {message && <div className="notice" role="status">{message}</div>}
    </Sheet>}
    {!panel && (message || volatile) && <div className="notice" role="status">{message || 'Almacenamiento desactivado. Progreso temporal.'}</div>}
  </main>
}
createRoot(document.getElementById('root')!).render(<Game/>)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js').catch(() => undefined)
}
