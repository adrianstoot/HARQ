import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, clues } from '../src/duel/bank.ts'
import { act, advance, cards, deadline, done, makeDeck, newMatch, ROUNDS, tick, TURN, view } from '../src/duel/engine.ts'
import { award, CHARGE, dayKey, initial, recharge } from '../src/duel/profile.ts'
import { createArena } from '../server/duel.ts'

const zero = 1000000
const one = { avatar: 0, name: 'Alba', frame: 0 }
const two = { avatar: 2, name: 'Leo', frame: 2 }
function sample(mode = 'campaign', seed = 25) {
  return newMatch('test', mode, seed, [one, two], zero, 0, dayKey())
}
function finish(m, correct = true) {
  for (let index = 0; index < ROUNDS; index++) {
    const value = (m.deck[index].answer + Number(!correct)) % 4
    assert.ok(act(m, 0, { type: 'answer', value, index }, m.start + 1500))
    advance(m, m.start + 3100)
  }
  assert.ok(done(m))
  return view(m)
}
test('Wheel and album share unique records. Daily seeds and topic training are reproducible', () => {
  assert.equal(clues.length, chapters.length)
  assert.equal(Object.keys(cards).length, clues.flat().length)
  assert.equal(new Set(Object.values(cards)).size, clues.flat().length)
  for (let seed = 0; seed < 100; seed++) {
    const focus = seed % (chapters.length + 1) - 1
    const deck = makeDeck(seed, focus)
    assert.deepEqual(deck, makeDeck(seed, focus))
    assert.equal(new Set(deck.map(q => q.prompt)).size, ROUNDS)
    if (focus === -1) assert.equal(new Set(deck.map(q => q.chapter)).size, ROUNDS)
    for (const q of deck) {
      if (focus !== -1) assert.equal(q.chapter, focus)
      assert.equal(new Set(q.choices).size, 4)
      assert.equal(q.choices[q.answer], clues[q.chapter].find(c => c[2] === q.prompt)[0])
    }
  }
})
test('Each power works once. Spy never removes the answer and cannot be bypassed', () => {
  const m = sample()
  const send = (type, value) => act(m, 0, { type, value, index: 0 }, zero + 2000)
  for (const value of [0,1,2]) {
    assert.ok(send('power', value))
    assert.equal(send('power', value), false)
  }
  assert.notEqual(m.hidden[0], m.deck[0].answer)
  assert.equal(send('answer', m.hidden[0]), false)
  assert.equal(deadline(m, 0), zero + TURN + 8000)
  assert.ok(send('answer', m.deck[0].answer))
  assert.equal(m.score[0], 288 * (m.deck[0].chapter === 10 ? 2 : 1))
  assert.equal(send('answer', 1), false)
  advance(m, zero + 5000)
  assert.equal(m.boosts[0], 0)
  assert.equal(send('answer', 0), false)
})
test('Timeout and expired actions settle only once', () => {
  const m = sample()
  const late = { type: 'answer', index: 0, value: m.deck[0].answer }
  assert.equal(act(m,0,late,zero+TURN),false)
  tick(m,zero+TURN+5000)
  assert.equal(m.history.length,1)
  assert.equal(m.history[0].picked[0],-2)
  assert.equal(m.score[0],0)
})
test('Campaign, energy, collection, daily chest and duplicate settlement', () => {
  const p = initial()
  const v = finish(sample())
  const win = award(p,v).next
  assert.ok(win.wins === 1 && win.xp > 0 && win.stage === 1 && win.stars[0] === 3)
  assert.equal(win.album.length,5)
  assert.equal(award(win,v).next,win)
  const lost = award(p,finish(sample('campaign',5),false)).next
  assert.equal(lost.energy,4)
  assert.equal(recharge(lost,lost.since+CHARGE).energy,5)
  const daily = finish(sample('daily'))
  const gains = award(p,daily)
  assert.ok(gains.qualifies && gains.gems > 0)
  assert.equal(award(gains.next,{...daily,id:'second'}).coins,0)
})
test('Room uses private views, independent deadlines, and a consistent result and board', () => {
  const host = createArena()
  const first = host({op:'host', player:one},zero)
  const second = host({op:'join', code:first.code, player:two},zero)
  assert.notEqual(first.token,second.token)
  assert.ok(host({op:'join',code:first.code},zero).error)
  assert.ok(host({op:'poll',code:first.code,token:'invalid'},zero).error)
  const send = (who, time, action) => host({op:action?'play':'poll',code:who.code,token:who.token,action},time).game
  let t = second.game.start
  for (let index=0;index<ROUNDS;index++) {
    const a=send(first,t)
    const b=send(second,t)
    assert.equal(a.seat,0)
    assert.equal(b.seat,1)
    assert.equal(a.question.answer,-1)
    assert.equal(a.deck,undefined)
    assert.equal(a.seed,undefined)
    assert.deepEqual(a.question,b.question)
    const answer=clues.flat().find(c=>c[2]===a.question.prompt)[0]
    const value=a.question.choices.indexOf(answer)
    send(first,t+400,{ type:'answer',index,value })
    const after=send(second,t+600)
    assert.equal(after.picked[0],-2)
    assert.equal(after.earned[0],0)
    const end=send(second,t+800,{ type:'answer',index,value:(value+1)%4 })
    assert.deepEqual(send(first,t+1200).score,end.score)
    assert.equal(end.question.answer,value)
    assert.equal(end.score[1],0)
    t=end.next
  }
  assert.ok(done(send(first,t)))
  assert.equal(host({op:'board'},t).leaders[0].name,one.name)
  assert.equal(host({op:'board'},t).leaders.length,1)
})
test('Quick matching, reconnect window and abandoned games', () => {
  const host = createArena()
  const a=host({op:'quick',player:one},zero)
  const b=host({op:'quick',player:two},zero+300)
  assert.equal(a.code,b.code)
  assert.equal(host({...a,op:'poll'},zero+25000).game.quit,-1)
  assert.equal(host({...a,op:'poll'},zero+33000).game.quit,1)
  assert.equal(host({op:'board'},zero+33001).leaders.length,0)
  assert.ok(host({...b,op:'poll'},zero+160000).error)
})
