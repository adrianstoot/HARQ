import { useEffect, useRef, useState } from 'react'
import { done, type Action, type Player, type View } from './engine'

export type Session = { code: string; token: string; quick: boolean }
export type Leader = Player & { score: number }
type Reply = Session & { game: View | null; now: number; leaders: Leader[]; error?: string }
const key = 'harq.duel.room'
async function rpc(data: object): Promise<Reply> {
  const timer = new AbortController()
  const abort = setTimeout(() => timer.abort(), 5200)
  try {
    const response = await fetch('./api/duel', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data), cache: 'no-store', signal: timer.signal,
    })
    if (!response.ok) throw new Error()
    return await response.json()
  } finally { clearTimeout(abort) }
}
export const leaderboard = () => rpc({ op: 'board' }).then(reply => reply.leaders)

export function shareText(message: string, url: string, notify: (text: string) => void) {
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'HARQ · Duelo de Reinos', text: message, url })
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(message + ' ' + url)
        notify('Enlace copiado')
      } else window.prompt('Copia este enlace para compartirlo', url)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') window.prompt('Copia el enlace', url)
    }
  }
  void share()
}

function restore(): Session | null {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null') }
  catch { return null }
}
export function useRoom(notify: (text: string) => void) {
  const [session, setSession] = useState<Session | null>(restore)
  const [game, setGame] = useState<View | null>(null)
  const [busy, setBusy] = useState(false)
  const [offline, setOffline] = useState(false)
  const offset = useRef(0)
  const serial = useRef(0)
  function save(s: Session | null) {
    setSession(s)
    try { if (s) sessionStorage.setItem(key, JSON.stringify(s)); else sessionStorage.removeItem(key) } catch { /* private browsing */ }
  }
  function clear(quit = false) {
    serial.current++
    if (session && quit) void rpc({ ...session, op: 'leave' }).catch(() => undefined)
    save(null)
    setBusy(false)
    setGame(null)
    setOffline(false)
  }
  async function request(op: 'host' | 'join' | 'quick' | 'poll' | 'play', data: object = {}) {
    const id = ++serial.current
    if (op !== 'poll') setBusy(true)
    const start = Date.now()
    try {
      const reply = await rpc({ ...session, op, ...data })
      if (id !== serial.current) return
      if (reply.error) {
        clear()
        notify(reply.error)
        return
      }
      if (!session) save({ code: reply.code, token: reply.token, quick: reply.quick })
      offset.current = reply.now - Math.round((Date.now() + start) / 2)
      setOffline(false)
      setGame(reply.game)
    } catch {
      if (serial.current !== id) return
      if (session) setOffline(true)
      else notify('Sin servidor de duelos. Puedes jugar la campaña o enviar un reto por enlace.')
    } finally { if (serial.current === id) setBusy(false) }
  }
  const finished = game && done(game)
  useEffect(() => {
    if (!session || finished || busy) return
    let cancelled = false
    let timeout = 0
    async function poll() {
      await request('poll')
      if (!cancelled) timeout = window.setTimeout(poll, 550)
    }
    void poll()
    return () => { cancelled = true; clearTimeout(timeout) }
  }, [session, finished, busy])
  return {
    session, game, offline, busy, offset, clear,
    connect: (op: 'host' | 'quick' | 'join', player: Player, code?: string) => request(op, { player, code }),
    send: (action: Action) => request('play', { action }),
  }
}
