/**
 * The sound of the garden, synthesised on the visitor's device.
 *
 * The model is a suikinkutsu: a buried jar that rings when water drips into
 * it, traditionally placed beside a dry garden. Nothing is downloaded, and
 * nothing plays until the visitor asks for it.
 */

/** An in-sen scale on D, spread over two octaves. */
const NOTES = [587.33, 622.25, 783.99, 880, 1046.5, 1174.66, 1244.51, 1567.98];
/** Struck-jar partials: frequency ratio, level, decay in seconds. */
const PARTIALS = [
  [1, 1, 3.4],
  [2.02, 0.32, 1.9],
  [3.01, 0.14, 1.1],
  [5.43, 0.07, 0.5],
] as const;

export class GardenSound {
  private readonly context = new AudioContext();
  private readonly master: GainNode;
  private readonly wet: ConvolverNode;
  private readonly rakeLevel: GainNode;
  private timer: number | undefined;
  private hour = 9;

  constructor() {
    const { context } = this;
    this.master = context.createGain();
    this.master.gain.value = 0;
    this.master.connect(context.destination);

    this.wet = context.createConvolver();
    this.wet.buffer = this.jar(4.2);
    const wetLevel = context.createGain();
    wetLevel.gain.value = 0.85;
    this.wet.connect(wetLevel).connect(this.master);

    const air = this.noise(5);
    const airTone = context.createBiquadFilter();
    airTone.type = 'lowpass';
    airTone.frequency.value = 340;
    const airLevel = context.createGain();
    airLevel.gain.value = 0.035;
    air.connect(airTone).connect(airLevel).connect(this.master);

    const grains = this.noise(3);
    const grainTone = context.createBiquadFilter();
    grainTone.type = 'bandpass';
    grainTone.frequency.value = 2600;
    grainTone.Q.value = 0.7;
    this.rakeLevel = context.createGain();
    this.rakeLevel.gain.value = 0;
    grains.connect(grainTone).connect(this.rakeLevel).connect(this.master);
  }

  private noise(seconds: number) {
    const { context } = this;
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.start();
    return source;
  }

  private jar(seconds: number) {
    const { context } = this;
    const length = Math.floor(context.sampleRate * seconds);
    const buffer = context.createBuffer(2, length, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let low = 0;
      for (let i = 0; i < length; i++) {
        low += (Math.random() * 2 - 1 - low) * 0.35;
        data[i] = low * (1 - i / length) ** 3.2;
      }
    }
    return buffer;
  }

  private readonly drip = () => {
    const { context } = this;
    const now = context.currentTime + 0.02;
    // Notes sink as the light does.
    const ceiling = Math.max(3, NOTES.length - Math.round((this.hour - 9) * 0.5));
    const note = (NOTES[Math.floor(Math.random() * ceiling)] ?? 880) * (1 + (Math.random() - 0.5) * 0.006);
    const level = 0.05 + Math.random() * 0.05;
    const pan = context.createStereoPanner();
    pan.pan.value = Math.random() * 1.2 - 0.6;
    pan.connect(this.wet);
    for (const [ratio, amount, decay] of PARTIALS) {
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.frequency.setValueAtTime(note * ratio * 1.012, now);
      tone.frequency.exponentialRampToValueAtTime(note * ratio, now + 0.07);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(level * amount, now + 0.006);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      tone.connect(envelope).connect(pan);
      tone.start(now);
      tone.stop(now + decay + 0.05);
    }
    this.timer = window.setTimeout(this.drip, 1700 + Math.random() * 4300);
  };

  async start() {
    await this.context.resume();
    this.master.gain.setTargetAtTime(0.9, this.context.currentTime, 0.6);
    window.clearTimeout(this.timer);
    this.drip();
  }

  stop() {
    window.clearTimeout(this.timer);
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.18);
    window.setTimeout(() => {
      if (this.master.gain.value < 0.02) void this.context.suspend();
    }, 1400);
  }

  rake(speed: number) {
    const now = this.context.currentTime;
    this.rakeLevel.gain.cancelScheduledValues(now);
    this.rakeLevel.gain.setTargetAtTime(0.012 + speed * 0.05, now, 0.04);
    this.rakeLevel.gain.setTargetAtTime(0, now + 0.12, 0.16);
  }

  setHour(hour: number) {
    this.hour = hour;
  }

  dispose() {
    window.clearTimeout(this.timer);
    void this.context.close();
  }
}
