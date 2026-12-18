/**
 * The clinic's music, made with ElevenLabs. See docs/assets.md.
 *
 * It is only fetched when a visitor asks for it. One player serves the whole
 * site, so the music goes on from page to page.
 */

const FILE = '/assets/audio/clinic-music.mp3';

/** Sixteen bars of four beats at 66 beats a minute. The file rings on for a moment after them. */
const LOOP = (16 * 4 * 60) / 66;

/** Quiet enough to read by. */
const LEVEL = 0.42;

class ClinicMusic {
  private context: AudioContext | null = null;
  private level: GainNode | null = null;
  private track: Promise<AudioBuffer> | null = null;
  private playing = false;
  private wanted = false;
  private readonly listeners = new Set<() => void>();

  /** For `useSyncExternalStore`. */
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  readonly isOn = () => this.wanted;

  private set(on: boolean) {
    this.wanted = on;
    for (const listener of this.listeners) listener();
  }

  readonly toggle = async () => {
    if (this.wanted) {
      this.set(false);
      this.fade(0);
      return;
    }
    this.set(true);
    try {
      await this.play();
    } catch {
      // No connection, or a browser that cannot play it. The page is complete without music.
      this.track = null;
      this.set(false);
    }
  };

  private async play() {
    if (!this.context) {
      this.context = new AudioContext();
      this.level = this.context.createGain();
      this.level.gain.value = 0;
      this.level.connect(this.context.destination);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) void this.context!.suspend();
        else if (this.wanted) void this.context!.resume();
      });
    }
    // Asked for before anything is awaited, because browsers only allow it during the press itself.
    const resumed = this.context.resume();
    this.track ??= fetch(FILE).then(async (response) => {
      if (!response.ok) throw new Error(`Music: ${response.status}`);
      return this.context!.decodeAudioData(await response.arrayBuffer());
    });
    const [track] = await Promise.all([this.track, resumed]);
    if (!this.wanted) return;
    if (!this.playing) {
      this.playing = true;
      const start = this.context.currentTime + 0.05;
      this.queue(track, start);
      this.queue(track, start + LOOP);
    }
    this.fade(LEVEL);
  }

  /** Each round starts on the bar line while the last one still rings, so the loop cannot be heard. */
  private queue(track: AudioBuffer, at: number) {
    const source = this.context!.createBufferSource();
    source.buffer = track;
    source.connect(this.level!);
    source.onended = () => this.queue(track, at + 2 * LOOP);
    source.start(at);
  }

  private fade(to: number) {
    const { context, level } = this;
    if (!context || !level) return;
    level.gain.cancelScheduledValues(context.currentTime);
    level.gain.setTargetAtTime(to, context.currentTime, to ? 0.9 : 0.25);
    if (to) return;
    window.setTimeout(() => {
      if (!this.wanted) void context.suspend();
    }, 1500);
  }
}

export const clinicMusic = new ClinicMusic();
