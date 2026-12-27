import { useEffect, useRef } from 'react'

let audio: AudioContext | undefined
const notes = {
  tap: [370], tick: [740], start: [220, 330, 440], power: [440, 660, 880],
  right: [523, 659, 784], wrong: [230, 153], win: [392, 523, 659, 784, 1047],
}
export function fx(p: { sound: boolean; haptic: boolean }, sound: keyof typeof notes) {
  if (p.haptic && !['tap', 'tick'].includes(sound)) {
    navigator.vibrate?.(sound === 'wrong' ? [45, 50, 45] : 18)
  }
  if (!p.sound || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    const ctx = audio
    notes[sound].forEach((hz, index) => {
      const o = ctx.createOscillator()
      const a = ctx.createGain()
      const t = ctx.currentTime + index * 0.083
      const length = sound === 'tap' || sound === 'tick' ? 0.063 : 0.32
      o.type = sound === 'wrong' ? 'triangle' : 'sine'
      o.frequency.setValueAtTime(hz, t)
      o.frequency.exponentialRampToValueAtTime(length < 0.1 ? hz / 2 : hz * 0.99, t + length)
      a.gain.setValueAtTime(0.001, t)
      a.gain.linearRampToValueAtTime(0.095, t + 0.008)
      a.gain.exponentialRampToValueAtTime(0.0001, t + length)
      o.connect(a).connect(ctx.destination)
      o.start(t)
      o.stop(t + length + 0.01)
    })
  } catch { /* Audio is optional in embedded browsers. */ }
}

export function Sparks({ burst = false }: { burst?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const node = canvas.current!
    const ctx = node.getContext('2d')
    if (!ctx) return
    const resize = new ResizeObserver(() => {
      node.width = node.clientWidth * 2
      node.height = node.clientHeight * 2
    })
    resize.observe(node)
    const bits = Array.from({ length: burst ? 95 : 32 }, () => ({
      x: Math.random(), y: Math.random(), vx: Math.random() - 0.5, v: 0.4 + Math.random() * 0.6,
      angle: Math.random() * 6.28, speed: 2 + Math.random() * 4,
    }))
    let frame = 0, last = 0
    const start = performance.now()
    const draw = (time: number) => {
      const t = (time - start) / 1000
      if (burst && t > 1.65) { ctx.clearRect(0, 0, node.width, node.height); return }
      frame = requestAnimationFrame(draw)
      if (time - last < (burst ? 15 : 32)) return
      last = time
      const w = node.width, h = node.height
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const b of bits) {
        const y = burst ? (0.36 + t * (0.6 * t - b.v)) : 1 - ((b.y + t * b.v * 0.34) % 1)
        const x = burst ? 0.5 + b.vx * t * 1.9 : b.x + Math.sin(b.angle + t * 1.8) * 0.028
        ctx.save()
        ctx.translate(x * w, y * h)
        ctx.rotate(burst ? b.angle + t * b.speed * 2 : Math.sin(t + b.angle) * 0.4)
        ctx.globalAlpha = burst ? Math.min(1, (1.65 - t) * 2) : Math.sin(Math.PI * y) * b.v
        ctx.fillStyle = burst && b.x > 0.7 ? '#61d7ff' : '#ffba4b'
        ctx.shadowBlur = 7
        ctx.shadowColor = '#ff8700'
        ctx.fillRect(0, 0, (burst ? 9 : 3) * b.v, (burst ? 19 : 6) * b.v)
        ctx.restore()
      }
    }
    frame = requestAnimationFrame(draw)
    return () => { resize.disconnect(); cancelAnimationFrame(frame) }
  }, [burst])
  return <canvas aria-hidden className={'sparks' + (burst ? ' burst' : '')} ref={canvas}/>
}
