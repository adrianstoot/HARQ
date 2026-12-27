import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleHelp, MessageCircle, Smile, Volume2, VolumeX, X } from 'lucide-react'
import atlas from 'virtual:duel-atlas'
import { chapters } from './bank'
import { cards, deadline, done, powers, reactions, result, ROUNDS, TURN, type Action, type Mode, type View } from './engine'
import { Art, Face, Versus } from './Art'
import { Sparks } from './fx'
import { level, rank, type award } from './profile'

export const modeName: Record<Mode, string> = {
  campaign: 'Campaña', daily: 'Desafío diario', practice: 'Entrenamiento', online: 'Duelo en vivo', challenge: 'Reto de amigos',
}
export function Photograph({ id }: { id: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <Art name="rank"/> : <img alt="" src={atlas[id].image} onError={() => setFailed(true)} />
}

export function Battle({ m, now, action, next, exit, reduce, sound, toggleSound, pending, reconnecting }: {
  m: View; now: number; action: (a: Action) => void; next: () => void; exit: () => void
  reduce: boolean; sound: boolean; toggleSound: () => void; pending: boolean; reconnecting: boolean
}) {
  const { question: q, seat, score, history, picked, next: reveal, boosts } = m
  const other = 1 - seat
  const left = Math.max(0, deadline(m, seat) - now)
  const waiting = picked[seat] !== -1 && !reveal
  const locked = Boolean(pending || reveal || waiting || left <= 0 || now < m.start)
  const [chat, setChat] = useState(false)
  const round = history.length + (reveal ? 0 : 1)
  const feedback = m.earned[seat] > 0 ? '¡Acierto! +' + m.earned[seat] : picked[seat] === -2 ? 'Sin tiempo' : 'Respuesta incorrecta'
  const send = (type: Action['type'], value: number) => action({ type, value, index: history.length })
  const info = [seat, other].map(i => {
    const n = history.filter(r => r.earned[i] > 0).length
    return n + '/' + ROUNDS + ' aciertos' + (!reveal && picked[i] !== -1 ? ' ✓' : '')
  })
  const total = score[seat] + score[other]
  const balance = !total ? 50 : 12 + 76 * score[seat] / total
  useEffect(() => { setChat(false) }, [reveal])
  const activeChat = [other, seat].find(i => now - m.chat[i].at < 2600)
  return <section className={'battle' + (reveal ? ' review' : '')}>
    <header>
      <Art name="head"/>
      <b>{modeName[m.mode]} · Ronda {round} de {ROUNDS}</b>
      <button className="exit" onClick={exit} aria-label="Salir de la partida"><ArrowLeft/></button>
      <button className="sound" onClick={toggleSound} aria-label={sound ? 'Silenciar' : 'Activar sonido'}>{sound ? <Volume2/> : <VolumeX/>}</button>
    </header>
    <Versus players={m.players} self={seat} info={info}/>
    <div className="keep">
      <Art name="fort"/>
      {!reduce && <Sparks/>}
      <div className="line"><i style={{width: balance + '%'}}/></div>
      {[seat, other].map(i => <div key={i} className={'pennant ' + (seat === i ? 'blue' : 'red')}>
        <strong key={score[i]}>{score[i]}</strong>PTS
      </div>)}
      <div role="timer" className={'clock' + (left <= 5000 && !reveal && !waiting ? ' urgent' : '')}>
        <Art name="clock"/>
        {reveal ? round + ' / ' + ROUNDS : waiting ? 'Listo' : '0:' + String(Math.min(23, Math.ceil(left / 1000))).padStart(2, '0')}
      </div>
      {activeChat !== undefined && <div className="speech" role="status">{m.players[activeChat].name} · {reactions[m.chat[activeChat].value]}</div>}
    </div>
    <div className="question" key={q.prompt}>
      <div className="plaque">{chapters[q.chapter]}{q.chapter === 10 && ' ×2'}</div>
      <h2>{q.prompt}</h2>
      <div className="time"><i style={{ transform: 'scaleX(' + Math.min(1, left / (deadline(m, seat) - m.start)) + ')' }} /></div>
      <div className="options">
        {q.choices.map((id, i) => {
          const right = !!reveal && q.answer === i
          const mine = picked[seat] === i
          const hidden = i === m.hidden[seat]
          const style = hidden ? ' removed' : right ? ' yes' : mine ? (reveal ? ' no' : ' chosen') : ''
          return <button className={'metal option' + style} disabled={locked || hidden} key={id} onClick={() => send('answer', i)}>
            <span className="thumb"><Photograph id={id}/></span>
            <b>{'ABCD'[i]}. {cards[id]}</b>
            {right ? <Check aria-label="Correcta"/> : (hidden || mine && !!reveal) ? <X/> : null}
            {!!reveal && picked[other] === i && <span className="their-choice" title="Elección rival"><Face player={m.players[other]}/></span>}
          </button>
        })}
      </div>
    </div>
    {reveal ? <div className="debrief">
      <b role="status" className={m.earned[seat] > 0 ? 'hit' : 'miss'}>{feedback} <small>Rival +{m.earned[other]}</small></b>
      <span>{atlas[q.choices[q.answer]].city} · {atlas[q.choices[q.answer]].country} · {atlas[q.choices[q.answer]].date}</span>
      <button className="gold" disabled={m.mode === 'online' && !done(m)} onClick={next}>
        {done(m) ? 'Ver resultado' : m.mode === 'online' ? 'Siguiente en ' + Math.max(0, Math.ceil((reveal - now) / 1000)) + ' s' : 'Siguiente pregunta'} <ArrowRight/>
      </button>
      {!reduce && m.earned[seat] > 0 && <Sparks burst/>}
    </div> : <>
      <div className="powers">
        <h3>{waiting ? 'Esperando al rival…' : 'Poderes tácticos · Un uso por duelo'}</h3>
        <div>{powers.map((label, i) => {
          const used = m.used[seat].includes(i)
          const active = Boolean(boosts[seat] & (1 << i))
          return <button className={'metal' + (active ? ' armed' : '')} key={label} disabled={locked || used} onClick={() => send('power', i)}>
            <Art name={(['spy','cannon','shield'] as const)[i]}/>
            <span>{label}<small>{active ? 'Activo' : used ? 'Usado' : ['Quita una', 'Puntos ×2', '+8 s'][i]}</small></span>
          </button>
        })}</div>
      </div>
      <div className="chat">
        {m.mode === 'online' ? <>
          {chat && <div className="emotes">{reactions.map((text, i) => <button key={text} onClick={() => { send('chat', i); setChat(false) }}>{text}</button>)}</div>}
          <button onClick={() => setChat(!chat)} aria-expanded={chat}><MessageCircle/> Mensajes rápidos <Smile/></button>
        </> : <span><CircleHelp size={17}/>{m.mode === 'daily' ? 'Acierta tres para abrir el cofre' : 'Gana quien sume más puntos'}</span>}
      </div>
    </>}
    {now < m.start && <div className="countdown"><Art name="vs"/><strong key={Math.ceil((m.start - now) / 1000)}>{Math.ceil((m.start - now) / 1000)}</strong><span>Duelo de Reinos</span></div>}
    {reconnecting && <div className="notice">Reconectando con la sala…</div>}
  </section>
}

export function Results({ m, reward, repeat, home, card, share, reduce }: {
  m: View; reward: ReturnType<typeof award>; repeat: () => void; home: () => void
  card: (id: string) => void; share: () => void; reduce: boolean
}) {
  const { seat, score } = m
  const victory = result(m, seat)
  return <section className="results">
    <div className="trophy"><Art name={victory === 1 ? 'cup' : 'swords'}/></div>
    {!reduce && victory === 1 && <Sparks burst/>}
    <h1>{reward.cleared ? '¡Reino conquistado!' : victory > 0 ? '¡Victoria!' : victory < 0 ? 'Derrota' : 'Empate'}</h1>
    <p>{m.quit >= 0 ? 'El rival ha abandonado' : modeName[m.mode]} · {score[seat]} a {score[1 - seat]} puntos</p>
    <Versus players={m.players} self={seat} info={[seat,1-seat].map(s => m.history.filter(h => h.earned[s] > 0).length + ' aciertos')}/>
    {reward.qualifies && <p>¡Cofre diario conseguido!</p>}
    {reward.levelUp && <h3 className="promotion">¡Nivel {level(reward.next.xp)}! · {rank(reward.next.xp)}</h3>}
    {m.mode === 'campaign' && victory > 0 && <div className="victory-stars" aria-label={reward.next.stars[m.stage] + ' estrellas'}>
      {[1,2,3].map(n => <span key={n} className={n <= reward.next.stars[m.stage] ? 'earned' : ''}>★</span>)}
    </div>}
    {reward.xp + reward.coins + reward.gems > 0 && <div className="prizes"><span><Art name="rank"/>+{reward.xp} XP</span><span><Art name="coin"/>+{reward.coins}</span><span><Art name="ruby"/>+{reward.gems}</span></div>}
    <h3>Repasa las obras · {reward.gained.length} nuevas</h3>
    <div className="recap">
      {m.history.map(({question: q, earned}) => {
        const id = q.choices[q.answer]
        return <button key={id} onClick={() => card(id)}><Photograph id={id}/><b>{cards[id]}</b>{earned[seat] ? <strong className="hit">+{earned[seat]}</strong> : <X className="miss"/>}<ArrowRight size={16}/></button>
      })}
    </div>
    <button className="gold" onClick={repeat}>{m.mode === 'online' ? 'Buscar otra batalla' : reward.qualifies ? 'Ver cofre diario' : m.mode === 'campaign' && victory > 0 && m.stage < 11 ? 'Siguiente fase' : 'Jugar de nuevo'}</button>
    <div className="row"><button className="metal" onClick={home}>Inicio</button><button className="metal" onClick={share}>Compartir</button></div>
  </section>
}
