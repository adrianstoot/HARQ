// Show historical train announcements as on-screen captions.
export class TrainCalls {
  constructor() {
    this.caption = document.getElementById('train-call');
    this.toggle = document.getElementById('calls-toggle');
  }

  update(runs, player, zone, hud, prefs) {
    const nearby = ['concourse','platform','stairs'].includes(zone);
    const run = nearby && prefs.people && this.toggle.checked && runs.find(r =>
      r.call && Math.abs(r.z-player.z) < (zone === 'concourse' ? 23 : 10));
    this.caption.hidden = !run || hud.hidden || hud.menuOpen;
    if (run) {
      const text = 'Platform ' + run.platform + ' · ' + run.call;
      if (this.caption.textContent !== text) this.caption.textContent = text;
    }
  }
}
