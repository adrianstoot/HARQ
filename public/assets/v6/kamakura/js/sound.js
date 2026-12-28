// All sounds are synthesised locally. The context is only created by the
// sound control, and is suspended in background tabs.
export function soundscape() {
  let ctx, master, sea, track, rumble, bells, steps, distant, click
  let enabled = false, lastBell = -1, lastStep = 0, lastSleeper = 0

  function bus() {
    const gain = ctx.createGain()
    gain.gain.value = 0
    const pan = ctx.createStereoPanner()
    gain.connect(pan).connect(master)
    return { gain, pan }
  }
  function place(bus, volume, pan) {
    bus.gain.gain.setTargetAtTime(volume, ctx.currentTime, .098)
    bus.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime, .098)
  }
  function noise(destination, hz, q) {
    const source = ctx.createBufferSource()
    source.buffer = click
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = q
    source.connect(filter).connect(destination.gain)
    source.start(0, Math.random() * 3)
    return filter
  }
  function strike(destination, pitch, duration, volume, delay = 0) {
    const env = ctx.createGain()
    const source = pitch ? ctx.createOscillator() : ctx.createBufferSource()
    const t = ctx.currentTime + delay
    if (pitch) source.frequency.value = pitch
    else source.buffer = click
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(volume, t + .005)
    env.gain.exponentialRampToValueAtTime(.00001, t + duration)
    source.connect(env).connect(destination.gain)
    source.start(t)
    source.stop(t + duration + .05)
  }
  function init() {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = .53
    master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
    click = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
    const wave = click.getChannelData(0)
    for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
    sea = bus()
    track = bus()
    steps = bus()
    distant = bus()
    bells = bus()
    noise(sea, 461, .464)
    noise(sea, 1377, .682)
    noise(distant, 224, .55)
    rumble = noise(track, 120, .713)
    noise(track, 494, 2.21)
    place(steps, .31, 0)
  }
  async function toggle() {
    if (!ctx) init()
    if (enabled) await ctx.suspend()
    else await ctx.resume()
    enabled = ctx.state === 'running'
    return enabled
  }
  document.addEventListener('visibilitychange', () => {
    if (!enabled) return
    if (document.hidden) ctx.suspend()
    else ctx.resume()
  })
  function update(t, p, service) {
    if (!enabled) return
    const { x, z, yaw, stride } = p
    const trainX = service.x - x
    const dx = Math.sign(trainX) * Math.max(Math.abs(trainX) - 10, 0)
    const range = Math.hypot(dx, z)
    const pan = (a, b) => (Math.cos(yaw) * a - Math.sin(yaw) * b) / Math.max(4.5, Math.hypot(a, b))
    const proximity = Math.min(1, 11 / Math.max(6, z + 29))
    const surf = .75 + .24 * Math.sin(t * 1.167) + .12 * Math.sin(t * 2.6 + .45)
    place(sea, proximity * surf * .228, .31 * Math.sin(yaw))
    place(distant, .145, -.08)
    place(track, .61 / (1 + (range / 10) ** 2), pan(dx, -z))
    place(bells, .46 / (1 + Math.hypot(x, z) * .07), pan(-x - 2.5, -z))
    rumble.frequency.setTargetAtTime(96 + service.speed * 6, ctx.currentTime, .16)
    if (service.warning && t - lastBell > .455) {
      for (const [freq, level] of [[797, .188], [811, .131], [1569, .072], [2180, .031]]) {
        strike(bells, freq, 1.33, level)
      }
      lastBell = t
    }
    if (range < 36 && Math.abs(service.x - lastSleeper) > 1.71) {
      strike(track, 68, .317, .333)
      strike(track, 137, .215, .134, .129)
      strike(track, 0, .119, .061)
      lastSleeper = service.x
    }
    if (stride - lastStep > Math.PI) {
      strike(steps, 62 + Math.random() * 23, .26, .19)
      strike(steps, 0, .106, z < -17 ? .049 : .025)
      lastStep = stride
    }
  }
  return { update, toggle }
}
