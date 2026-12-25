import type { BuilderPhaseId, SeasonId, SimSpeed, TimeSnapshot } from '../types';

/**
 * Roman Calendar, Speed Control (0x / 1x / 4x / 16x), Day/Night Cycle & Orbital Time-Lapse Recorder.
 * Starts in April 119 AD under Emperor Hadrian (initial rebuilding campaign of the Pantheon).
 */

const ROMAN_MONTHS = [
  'Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius',
  'Iulius', 'Augustus', 'September', 'October', 'November', 'December',
];

const SEASON_LABELS: Record<SeasonId, string> = {
  ver: 'Primavera',
  aestas: 'Verano',
  autumnus: 'Otoño',
  hiems: 'Invierno',
};

export interface TimelapseKeyframe {
  dayTotal: number;
  phaseId: BuilderPhaseId;
  phaseRatios: number[];
  overall: number;
}

export class TimeSystem {
  private day = 14;
  private month = 3; // 0-indexed (3 = Aprilis)
  private yearAd = 119;
  private hour = 8.4; // Golden Roman morning start
  private speed: SimSpeed = 1;
  private totalDaysElapsed = 0;
  private dayRemainder = 0;

  // Time-lapse orbital playback state
  private keyframes: TimelapseKeyframe[] = [
    { dayTotal: 0, phaseId: 0, phaseRatios: [0.25, 0, 0, 0, 0, 0], overall: 0.04 },
  ];
  private timelapseActive = false;
  private timelapseElapsed = 0;
  private readonly timelapseDuration = 11.0;

  setSpeed(next: SimSpeed) {
    this.speed = next;
  }

  getSpeed(): SimSpeed {
    return this.speed;
  }

  cycleSpeed(): SimSpeed {
    const order: SimSpeed[] = [0, 1, 4, 16];
    const idx = order.indexOf(this.speed);
    this.speed = order[(idx + 1) % order.length];
    return this.speed;
  }

  setHour(hour: number) {
    this.hour = ((hour % 24) + 24) % 24;
  }

  getSeason(): SeasonId {
    if (this.month >= 2 && this.month <= 4) return 'ver';
    if (this.month >= 5 && this.month <= 7) return 'aestas';
    if (this.month >= 8 && this.month <= 10) return 'autumnus';
    return 'hiems';
  }

  isNight(): boolean {
    return this.hour < 6.0 || this.hour > 19.6;
  }

  getSunAngles(): { azimuthDeg: number; elevationDeg: number } {
    // Daylight arc from 06:00 (East) -> 12:30 (South peak) -> 19:30 (West)
    const normalized = (this.hour - 6.0) / 13.5;
    const clamped = Math.max(-0.25, Math.min(1.25, normalized));
    const azimuthDeg = 82 + clamped * 196;
    const seasonBoost = this.getSeason() === 'aestas' ? 14 : this.getSeason() === 'hiems' ? -12 : 4;
    const elevationDeg = Math.sin(Math.max(0, Math.min(1, clamped)) * Math.PI) * (54 + seasonBoost) + (clamped < 0 || clamped > 1 ? -14 : 6);
    return { azimuthDeg, elevationDeg };
  }

  recordKeyframe(phaseId: BuilderPhaseId, phaseRatios: number[], overall: number) {
    const last = this.keyframes[this.keyframes.length - 1];
    if (last && Math.abs(last.overall - overall) < 0.025 && last.phaseId === phaseId) return;
    this.keyframes.push({
      dayTotal: Math.round(this.totalDaysElapsed),
      phaseId,
      phaseRatios: [...phaseRatios],
      overall,
    });
    if (this.keyframes.length > 90) this.keyframes.shift();
  }

  startTimelapse(): boolean {
    this.timelapseActive = true;
    this.timelapseElapsed = 0;
    return true;
  }

  stopTimelapse() {
    this.timelapseActive = false;
    this.timelapseElapsed = 0;
  }

  isTimelapseActive() {
    return this.timelapseActive;
  }

  /**
   * Advances Roman calendar and returns fractional days elapsed this tick.
   * At 1x speed: ~0.045 game-hours per real second (~9 min per day cycle; 16x sweeps days quickly!).
   */
  update(realDt: number): { daysPassed: number; wholeDayTick: number; timelapseRatio: number | null } {
    if (this.timelapseActive) {
      this.timelapseElapsed += realDt;
      const ratio = Math.min(1, this.timelapseElapsed / this.timelapseDuration);
      this.hour = (this.hour + realDt * 4.2) % 24;
      if (ratio >= 1) {
        this.timelapseActive = false;
        return { daysPassed: 0, wholeDayTick: 0, timelapseRatio: null };
      }
      return { daysPassed: 0, wholeDayTick: 0, timelapseRatio: ratio };
    }

    if (this.speed === 0) return { daysPassed: 0, wholeDayTick: 0, timelapseRatio: null };

    const hoursDelta = realDt * 0.28 * this.speed;
    this.hour += hoursDelta;
    let wholeDays = 0;
    while (this.hour >= 24) {
      this.hour -= 24;
      this.advanceOneDay();
      wholeDays += 1;
    }
    const daysDelta = hoursDelta / 24;
    this.totalDaysElapsed += daysDelta;
    this.dayRemainder += daysDelta;
    if (this.dayRemainder >= 1) {
      const n = Math.floor(this.dayRemainder);
      this.dayRemainder -= n;
      wholeDays = Math.max(wholeDays, n);
    }
    return { daysPassed: daysDelta, wholeDayTick: wholeDays, timelapseRatio: null };
  }

  private advanceOneDay() {
    this.day += 1;
    if (this.day > 30) {
      this.day = 1;
      this.month += 1;
      if (this.month >= 12) {
        this.month = 0;
        this.yearAd += 1;
      }
    }
  }

  getMonthIndex() {
    return this.month;
  }

  getYearAd() {
    return this.yearAd;
  }

  getSnapshot(): TimeSnapshot {
    const season = this.getSeason();
    const hh = Math.floor(this.hour);
    const mm = Math.floor((this.hour - hh) * 60);
    return {
      day: this.day,
      month: this.month + 1,
      monthRoman: ROMAN_MONTHS[this.month],
      yearAd: this.yearAd,
      hour: this.hour,
      season,
      seasonLabelEs: SEASON_LABELS[season],
      formattedDate: `${this.day} ${ROMAN_MONTHS[this.month]} ${this.yearAd} d.C. · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
      speed: this.speed,
      isNight: this.isNight(),
      totalDaysElapsed: Math.floor(this.totalDaysElapsed),
      timelapseActive: this.timelapseActive,
      timelapseProgress: this.timelapseActive ? Math.min(1, this.timelapseElapsed / this.timelapseDuration) : 0,
      timelapseFrames: this.keyframes.length,
    };
  }
}
