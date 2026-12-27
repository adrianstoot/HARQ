import type { IncomingMessage, ServerResponse } from 'node:http'
import { randomInt, randomUUID } from 'node:crypto'
import { act, done, newMatch, result, tick, view, type Action, type Match, type Player } from '../src/duel/engine.ts'

type Member = { player: Player; token: string; seen: number }
type Room = { code: string; quick: boolean; members: Member[]; match?: Match; finished?: number }
type Request = { op: string; code?: string; token?: string; player?: Player; action?: Action }
type Rank = { name: string; score: number; avatar: number; frame: number }

function identity(input?: Player): Player {
  return {
    name: String(input?.name || '').replace(/[^\p{L}\p{M}\d ._-]/gu, '').trim().slice(0, 14) || 'Viajero',
    avatar: input && Number.isInteger(input.avatar) && input.avatar >= 0 && input.avatar < 6 ? input.avatar : 0,
    frame: input && Number.isInteger(input.frame) && input.frame >= 0 && input.frame < 4 ? input.frame : 0,
  }
}

// One game instance per server, shared by development and the built app.
// A room's state and credentials never go into the public leaderboard.
export function createArena() {
  const rooms = new Map<string, Room>()
  const leaders: Rank[] = []
  function settle(room: Room, now: number) {
    const m = room.match
    if (!m || room.finished) return
    tick(m, now)
    if (!done(m)) m.quit = room.members.findIndex(member => now - member.seen > 30000)
    if (!done(m)) return
    room.finished = now
    if (m.quit !== -1) return
    for (let i = 0; i < 2; i++) {
      if (result(m, i) >= 0 && m.score[i] > 0) leaders.push({ ...m.players[i], score: m.score[i] })
    }
    leaders.sort((a, b) => b.score - a.score)
    leaders.length = Math.min(20, leaders.length)
  }
  function handle(body: Request, now: number) {
    for (const [key, room] of rooms) {
      if (room.finished ? now - room.finished > 120000 : room.members.every(p => now - p.seen > 45000)) rooms.delete(key)
    }
    const { op } = body
    if (op === 'board') return { leaders }
    let room = rooms.get(String(body.code))
    let seat = -1
    if (op === 'host' || op === 'quick' || op === 'join') {
      if (op === 'quick') room = [...rooms.values()].find(r => r.quick && !r.match && now - r.members[0].seen < 8000)
      if (op === 'host' || (op === 'quick' && !room)) {
        if (rooms.size >= 300) return { error: 'Todas las salas están ocupadas. Inténtalo más tarde.' }
        let code: string
        do { code = String(randomInt(100000, 1000000)) } while (rooms.has(code))
        room = { code, quick: op === 'quick', members: [] }
        rooms.set(code, room)
      }
      if (!room || room.match || (room.members.length && now - room.members[0].seen > 30000))
        return { error: 'La sala está llena o ha caducado. Comprueba el código.' }
      seat = room.members.push({ player: identity(body.player), token: randomUUID(), seen: now }) - 1
      if (seat === 1) {
        room.match = newMatch(randomUUID(), 'online', randomInt(0x100000000), room.members.map(x => x.player), now + 4500)
      }
    } else {
      if (!room || (seat = room.members.findIndex(x => x.token === body.token)) < 0)
        return { error: 'La sala ya no está disponible.' }
      settle(room, now)
      room.members[seat].seen = now
      if (op === 'leave') {
        if (!room.match) rooms.delete(room.code)
        else if (!done(room.match)) room.match.quit = seat
      }
      if (op === 'play' && room.match && body.action) act(room.match, seat, body.action, now)
    }
    settle(room, now)
    return {
      code: room.code, token: room.members[seat].token, quick: room.quick,
      game: room.match ? view(room.match, seat) : null, now,
    }
  }
  return handle
}

export function arenaMiddleware() {
  const handle = createArena()
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] !== '/api/duel') return next()
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    try {
      if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json') ||
        (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) {
        res.writeHead(403).end('{}')
        return
      }
      let raw = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 1024) { res.writeHead(413).end('{}'); return }
      }
      res.end(JSON.stringify(handle(JSON.parse(raw), Date.now())))
    } catch {
      res.writeHead(400).end('{}')
    }
  }
}
