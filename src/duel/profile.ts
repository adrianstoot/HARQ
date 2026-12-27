import { cards, done, result, type Player, type View } from './engine.ts'

export const STORAGE = 'harq.duelo.v1'
export const CHARGE = 12 * 60 * 1000
export const frames = ['Bronce', 'Zafiro', 'Esmeralda', 'Rubí real']
export const costs = [0, 250, 500, 5]
export const titles = ['Aprendiz', 'Cantero', 'Alarife', 'Maestro de obras', 'Arquitecto real', 'Gran arquitecto']
export const level = (xp: number) => 1 + Math.floor(xp / 400)
export const rank = (xp: number) => titles[Math.min(5, Math.floor(xp / 1200))]
export const dayKey = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('')

export type Entry = Player & { score: number; mode: View['mode']; win: number; id: string; correct: number; rival: string; day: string }
export type Profile = Player & {
  xp: number; coins: number; gems: number; energy: number; since: number
  wins: number; played: number; right: number; answered: number; best: number
  stage: number; stars: number[]; album: string[]; recent: string[]
  entries: Entry[]; owned: number[]; daily: string; streak: number
  sound: boolean; haptic: boolean; reduced: boolean
}

export function initial(): Profile {
  return {
    name: 'Viajero', avatar: 0, frame: 0, xp: 0, coins: 150, gems: 0,
    energy: 5, since: Date.now(), wins: 0, played: 0, right: 0, answered: 0, best: 0,
    stage: 0, stars: Array(12).fill(0), album: [], recent: [], entries: [], owned: [0],
    daily: '', streak: 0, sound: true, haptic: true, reduced: false,
  }
}
export function recharge(p: Profile, now: number) {
  const count = Math.floor((now - p.since) / CHARGE)
  return p.energy >= 5 || count <= 0 ? p :
    { ...p, energy: Math.min(5, p.energy + count), since: p.since + count * CHARGE }
}
export function loadProfile(): Profile {
  try {
    const p = { ...initial(), ...JSON.parse(localStorage.getItem(STORAGE) || '{}') }
    if (!Array.isArray(p.entries) || !Array.isArray(p.album) || !Array.isArray(p.stars) || !Array.isArray(p.owned)) return initial()
    p.album = p.album.filter((id: string) => Object.prototype.hasOwnProperty.call(cards, id))
    return recharge(p, Date.now())
  } catch { return initial() }
}

export function award(p: Profile, m: View) {
  const seat = m.seat
  const win = result(m, seat)
  const score = m.score[seat]
  const right = m.history.filter(r => r.earned[seat] > 0)
  const ids = right.map(r => r.question.choices[r.question.answer])
  const isDaily = m.mode === 'daily'
  const isCampaign = m.mode === 'campaign'
  const qualifies = isDaily && ids.length >= 3 && m.day !== p.daily
  const scored = m.mode !== 'practice' && m.mode !== 'challenge' && (!isDaily || qualifies)
  const victory = win > 0
  const bonus = qualifies ? 150 : 0
  const xp = scored ? 15 * ids.length + Math.floor(score / 10) + (victory ? 50 : 0) : 0
  const coins = scored ? 8 * ids.length + (victory ? 30 : 0) + bonus : 0
  const gems = Number(qualifies || (isCampaign && victory && !p.stars[m.stage])) + Number(level(p.xp + xp) > level(p.xp))
  const stars = [...p.stars]
  if (isCampaign && victory) stars[m.stage] = Math.max(stars[m.stage], ids.length === 5 ? 3 : ids.length >= 3 ? 2 : 1)
  const lose = isCampaign && win < 0
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const entry: Entry = { ...m.players[seat], score, win, mode: m.mode, id: m.id, rival: m.players[1 - seat].name, day: m.day || dayKey(), correct: ids.length }
  const next: Profile = {
    ...p, xp: p.xp + xp, coins: p.coins + coins, gems: p.gems + gems,
    energy: lose ? Math.max(0, p.energy - 1) : p.energy,
    since: lose && p.energy === 5 ? Date.now() : p.since,
    stage: isCampaign && victory ? Math.max(p.stage, Math.min(11, m.stage + 1)) : p.stage, stars,
    played: p.played + 1, wins: p.wins + Number(victory), best: Math.max(p.best, score),
    right: p.right + ids.length, answered: p.answered + m.history.length,
    album: [...new Set([...ids, ...p.album])],
    recent: [...m.history.map(r => r.question.choices[r.question.answer]), ...p.recent].slice(0, 50),
    entries: [entry, ...p.entries].slice(0, 60),
    daily: qualifies ? m.day : p.daily,
    streak: qualifies ? (p.daily === dayKey(yesterday) ? p.streak + 1 : 1) : p.streak,
  }
  const duplicate = !done(m) || p.entries.some(e => e.id === m.id) || m.quit === seat
  return { next: duplicate ? p : next, coins, gems, xp, gained: ids.filter(id => !p.album.includes(id)), qualifies,
    levelUp: level(next.xp) > level(p.xp), cleared: isCampaign && victory && m.stage === 11 }
}
