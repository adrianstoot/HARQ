import { clues } from './bank.ts'

export const ROUNDS = 5
export const TURN = 15000
export const EXTRA = 8000
export const READ = 6500
export const masters = ['Vitruvio', 'Vauban', 'Leonor', 'Le Corbusier']
export const powers = ['Espía', 'Trabuquete', 'Escudo']
export const reactions = ['¡Buena suerte!', '¡Bien jugado!', '¡Por mi reino!', '¡Qué difícil!', '¡Bravo!', '¡Revancha!']
export const cards = Object.fromEntries(clues.flat().map(([id, name]) => [id, name]))
export type Player = { name: string; avatar: number; frame: number }
export type Mode = 'campaign' | 'daily' | 'practice' | 'online' | 'challenge'
export type Question = { chapter: number; prompt: string; choices: string[]; answer: number }
export type Round = {
  question: Question
  picked: number[]
  earned: number[]
}
export type Action = { type: 'answer' | 'power' | 'chat'; value: number; index: number }
export type Match = {
  id: string; mode: Mode; day: string; stage: number; seed: number
  players: Player[]; deck: Question[]; history: Round[]
  start: number; next: number; score: number[]; used: number[][]
  picked: number[]; earned: number[]; hidden: number[]; boosts: number[]
  chat: { at: number; value: number }[]; quit: number
  replay?: { picked: number; points: number }[]
}
export type View = Omit<Match, 'deck' | 'seed'> & { question: Question; seat: number }

export function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}
function shuffle<T>(list: T[], roll: () => number) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1))
    ;[copy[j], copy[i]] = [copy[i], copy[j]]
  }
  return copy
}
export function makeDeck(seed: number, focus = -1, recent: string[] = [], intro = false): Question[] {
  const roll = random(seed)
  const order = shuffle(clues.map((_, i) => i), roll)
  if (intro) order.unshift(...order.splice(order.indexOf(0), 1))
  const seen = new Set(recent)
  const picked = new Set<string>()
  return order.slice(0, ROUNDS).map((sector, i) => {
    const chapter = focus < 0 ? sector : focus
    const pool = shuffle(clues[chapter], roll).filter(([id]) => !picked.has(id))
    const [target, , prompt] = intro && !i ? clues[0][0] : pool.find(([id]) => !seen.has(id)) ?? pool[0]
    picked.add(target)
    const others = shuffle(clues[chapter].map(([id]) => id).filter(id => id !== target), roll)
    const choices = shuffle([target, ...others.slice(0, 3)], roll)
    return { chapter, prompt, choices, answer: choices.indexOf(target) }
  })
}
export function newMatch(id: string, mode: Mode, seed: number, players: Player[], start: number, stage = 0, day = '', deck = makeDeck(seed)): Match {
  return {
    id, mode, stage, seed, day, players, deck, history: [], start, next: 0,
    score: [0, 0], used: [[], []], picked: [-1, -1], hidden: [-1, -1],
    earned: [0, 0], boosts: [0, 0], chat: [{ at: 0, value: 0 }, { at: 0, value: 0 }], quit: -1,
  }
}
export function deadline(m: Match | View, seat: number) {
  return m.start + TURN + (m.boosts[seat] & 4 ? EXTRA : 0)
}
export function done(m: Match | View) {
  return m.quit >= 0 || m.history.length === ROUNDS
}
export function result(m: Match | View, seat: number) {
  return m.quit < 0 ? Math.sign(m.score[seat] - m.score[1 - seat]) : m.quit === seat ? -1 : 1
}
export function view(m: Match, seat = 0): View {
  const { deck, seed, ...state } = m
  const review = Boolean(m.next)
  const question = { ...deck[Math.max(0, m.history.length - Number(review))] }
  const picked = [...m.picked]
  const earned = [...m.earned]
  const hidden = [...m.hidden]
  if (!review) {
    question.answer = -1
    if (picked[1 - seat] !== -1) picked[1 - seat] = -2
    hidden[1 - seat] = -1
    earned[1 - seat] = 0
  }
  return { ...state, question, picked, earned, hidden, seat }
}

function answer(m: Match, seat: number, choice: number, now: number) {
  const q = m.deck[m.history.length]
  m.picked[seat] = choice
  if (choice === q.answer) {
    let combo = 0
    for (let i = m.history.length - 1; i >= 0 && m.history[i].earned[seat] > 0; i--) combo++
    const speed = Math.max(0, Math.ceil((m.start + TURN - now) / 300))
    const multiplier = (q.chapter === 10 ? 2 : 1) * (m.boosts[seat] & 2 ? 2 : 1)
    m.earned[seat] = (100 + 10 * combo + speed) * multiplier
    if (seat === 1 && m.replay) m.earned[seat] = m.replay[m.history.length].points
  }
  if (m.picked.includes(-1)) return
  m.score = m.score.map((n, i) => n + m.earned[i])
  m.history.push({ question: q, picked: m.picked, earned: m.earned })
  m.next = now + READ
}
export function advance(m: Match, now: number) {
  if (!m.next || done(m)) return
  m.picked = [-1, -1]
  m.hidden = [-1, -1]
  m.earned = [0, 0]
  m.boosts = [0, 0]
  m.start = now
  m.next = 0
}

// Called by the host clock. A late submission first settles any expired turn.
export function tick(m: Match, now: number) {
  if (done(m) || now < m.start) return
  if (m.next) {
    if (m.mode === 'online' && now >= m.next) advance(m, now)
    return
  }
  if (m.mode !== 'online' && m.picked[1] === -1) {
    const roll = random(m.seed ^ Math.imul(m.history.length + 1, 0x9e3779b9))
    const when = m.start + 3100 + Math.floor(roll() * 7000)
    if (now >= when || m.picked[0] !== -1) {
      const q = m.deck[m.history.length]
      const skill = m.mode === 'daily' ? 0.56 : 0.32 + m.stage * 0.05
      const choice = roll() < skill ? q.answer : (q.answer + 1 + Math.floor(roll() * 3)) % 4
      if (m.stage >= 4 && m.history.length === 3) m.boosts[1] = 2
      answer(m, 1, m.replay?.[m.history.length].picked ?? choice, when)
    }
  }
  for (const seat of [0, 1]) {
    if (m.picked[seat] === -1 && now >= deadline(m, seat)) answer(m, seat, -2, now)
  }
}
export function act(m: Match, seat: number, action: Action, now: number) {
  tick(m, now)
  const { type, value, index } = action
  if (!Number.isInteger(value) || value < 0 || done(m)) return false
  if (type === 'chat' && value < reactions.length && now - m.chat[seat].at > 1000) {
    m.chat[seat] = { value, at: now }
    return true
  }
  if (now < m.start || m.next || index !== m.history.length || m.picked[seat] !== -1) return false
  const q = m.deck[index]
  if (type === 'answer' && value < 4 && value !== m.hidden[seat]) {
    answer(m, seat, value, now)
    tick(m, now)
    return true
  }
  if (type !== 'power' || value >= powers.length || m.used[seat].includes(value)) return false
  m.used[seat].push(value)
  m.boosts[seat] |= 1 << value
  if (value === 0) m.hidden[seat] = (q.answer + 1 + ((m.seed >>> index) % 3)) % 4
  return true
}
