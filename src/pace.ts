// The time-based quality controller, shared by the page's world and the library's sites.
// Timed in milliseconds, not frames, and measured against the display's own interval, so it behaves the same at 60, 120 and 144 Hz.
// A step up that does not hold makes the next try wait four times longer.
export class Pace {
  private ema = 16.7;
  private refresh = 16.7;
  private slowMs = 0;
  private fastMs = 0;
  private upWait = 10000;
  private lastUp = -1e9;
  private clock = 0;

  /** Feed one frame's length. Returns the tier to use now. */
  step(dtMs: number, tier: number, top: number): number {
    if (dtMs > 250) return tier;
    this.clock += dtMs;
    this.ema += (dtMs - this.ema) * (1 - Math.exp(-dtMs / 200));
    this.refresh = Math.max(6.9, Math.min(this.refresh, this.ema));
    // a steady 30 a second is a phone saving its battery (Low Power Mode) or a browser holding a framed page back, not a page that is too heavy: fewer pixels would not make it faster
    const held = this.ema >= 31 && this.ema <= 36;
    this.slowMs = this.ema > 20 && !held ? this.slowMs + dtMs : 0;
    this.fastMs = this.ema < this.refresh * 1.15 ? this.fastMs + dtMs : 0;
    if (this.slowMs > (this.ema > 40 ? 400 : 900) && tier > 0) {
      if (this.clock - this.lastUp < 8000) this.upWait = Math.min(this.upWait * 4, 600000);
      this.slowMs = 0;
      this.ema = this.refresh;
      return tier - 1;
    }
    if (this.fastMs > this.upWait && tier < top) { this.fastMs = 0; this.lastUp = this.clock; return tier + 1; }
    return tier;
  }
}
