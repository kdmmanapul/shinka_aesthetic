import { gsap } from '@/lib/gsap';
import { type FaceArea } from '@/content/procedures';
import { areaScene, faceAreas, type SceneName, scenes, type SceneState } from './scenes';
import { type PatternName, type SandState } from './state';
import { type SandRenderer } from './renderer';

/** A camera position tied to a place on the page. */
export interface Stop {
  scene: SceneName;
  /** Document offset in pixels at which the scene is fully composed. */
  at: number;
}

const KEYS = Object.keys(scenes.hero.landscape) as (keyof SceneState)[];
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Pixel budgets. The shader is full-screen, so cost follows area, not density. */
const BUDGET = { landscape: 2_300_000, portrait: 900_000 };

/**
 * Choreographs the sand. Pages describe where the camera should be at each
 * scroll position; the director eases towards it and draws only when something
 * on the sand has actually changed.
 */
class SandDirector {
  readonly state: SandState = {
    ...scenes.hero.landscape,
    drawn: 0,
    touchX: 0,
    touchY: 0,
    touchRadius: 0,
    touchStrength: 0,
  };

  private renderer: SandRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private stops: Stop[] = [];
  private single: { state: SceneState; pattern: PatternName } | null = null;
  private goal: SceneState = scenes.hero.landscape;
  private windows = new Map<HTMLElement, boolean>();
  private clearings = new Set<HTMLElement>();
  private observer: IntersectionObserver | null = null;

  private pattern: PatternName = 'garden';
  private patternFrom: PatternName = 'garden';
  private patternOverride: PatternName | null = null;
  private sweep = { value: 0 };
  private sweepTween: gsap.core.Tween | null = null;

  private reduced = false;
  private dirty = true;
  private arrived = false;
  private quality = 1;
  private slowFrames = 0;
  private lastPoint: [number, number] | null = null;
  private pointer: { x: number; y: number } | null = null;
  private clock = 0;
  private scroll = -1;
  private skip = false;

  /** Called with 0..1 as the visitor rakes, so sound can follow the hand. */
  onRake: ((speed: number) => void) | null = null;
  onHour: ((hour: number) => void) | null = null;
  /** Called once, after the first frame is on the canvas. */
  onReady: (() => void) | null = null;

  attach(canvas: HTMLCanvasElement, renderer: SandRenderer, reduced: boolean) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.reduced = reduced;
    this.arrived = false;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) this.windows.set(entry.target as HTMLElement, entry.isIntersecting);
        this.invalidate();
      },
      { rootMargin: '10% 0px' },
    );
    for (const element of this.windows.keys()) this.observer.observe(element);
    this.resize();
    gsap.ticker.add(this.frame);
  }

  detach() {
    gsap.ticker.remove(this.frame);
    this.sweepTween?.kill();
    this.observer?.disconnect();
    this.observer = null;
    this.renderer = null;
    this.canvas = null;
  }

  invalidate() {
    this.dirty = true;
  }

  get portrait() {
    return window.innerWidth / window.innerHeight < 0.86;
  }

  resize() {
    if (!this.canvas || !this.renderer) return;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const budget = this.portrait ? BUDGET.portrait : BUDGET.landscape;
    const density = Math.min(window.devicePixelRatio, 1.6, Math.sqrt(budget / (width * height)));
    const scale = density * this.quality;
    this.renderer.resize(width * scale, height * scale);
    this.invalidate();
  }

  /* ---------- what pages ask for ---------- */

  /** Follow the scroll position through a list of scenes. */
  follow(stops: Stop[]) {
    this.single = null;
    this.stops = [...stops].sort((a, b) => a.at - b.at);
    this.invalidate();
  }

  /** Hold one scene, for pages without a scroll narrative. */
  hold(name: SceneName, area?: FaceArea) {
    const chosen = scenes[name];
    const base = this.portrait ? chosen.portrait : chosen.landscape;
    let state = base;
    if (area) {
      const close = areaScene(area);
      state = this.portrait ? { ...close, distance: 12, fov: 42, shiftX: 0, shiftY: 0.42 } : close;
    }
    this.single = { state, pattern: chosen.pattern };
    this.stops = [];
    this.invalidate();
  }

  overridePattern(pattern: PatternName | null) {
    this.patternOverride = pattern;
    this.invalidate();
  }

  touch(area: FaceArea | null) {
    const { state } = this;
    if (!area) {
      gsap.to(state, { touchStrength: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
      return;
    }
    const spot = faceAreas[area];
    if (state.touchStrength < 0.05) {
      state.touchX = spot.x;
      state.touchY = spot.y;
      state.touchRadius = 0.05;
    }
    gsap.to(state, {
      touchX: spot.x,
      touchY: spot.y,
      touchRadius: spot.radius,
      touchStrength: 1,
      duration: this.reduced ? 0 : 0.9,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  /** The opening gesture: one pass of the rake across an untouched bed. */
  draw(animate: boolean) {
    if (!animate || this.reduced) {
      this.state.drawn = 1;
      this.invalidate();
      return;
    }
    gsap.fromTo(this.state, { drawn: 0 }, { drawn: 1, duration: 3.4, delay: 0.6, ease: 'power2.inOut' });
  }

  addWindow(element: HTMLElement) {
    this.windows.set(element, true);
    this.observer?.observe(element);
    return () => {
      this.windows.delete(element);
      this.observer?.unobserve(element);
    };
  }

  addClearing(element: HTMLElement) {
    this.clearings.add(element);
    this.invalidate();
    return () => {
      this.clearings.delete(element);
      this.invalidate();
    };
  }

  point(x: number, y: number) {
    this.pointer = { x, y };
  }

  lift() {
    this.pointer = null;
    this.lastPoint = null;
  }

  /* ---------- every frame ---------- */

  private composeGoal(): PatternName {
    if (this.single) {
      this.goal = this.single.state;
      return this.single.pattern;
    }
    const { stops } = this;
    const first = stops[0];
    if (!first) return this.pattern;
    const view = this.portrait ? 'portrait' : 'landscape';
    const y = window.scrollY;
    let index = 0;
    while (index < stops.length - 1 && y >= (stops[index + 1]?.at ?? Infinity)) index++;
    const from = stops[index] ?? first;
    const to = stops[index + 1];
    if (!to || y <= from.at) {
      this.goal = scenes[from.scene][view];
      return scenes[from.scene].pattern;
    }
    const raw = (y - from.at) / Math.max(1, to.at - from.at);
    if (this.reduced) {
      const nearest = raw < 0.5 ? from.scene : to.scene;
      this.goal = scenes[nearest][view];
      return scenes[nearest].pattern;
    }
    const t = smooth(raw);
    const a = scenes[from.scene][view];
    const b = scenes[to.scene][view];
    const mixed = { ...a };
    for (const key of KEYS) mixed[key] = a[key] + (b[key] - a[key]) * t;
    this.goal = mixed;
    return raw < 0.5 ? scenes[from.scene].pattern : scenes[to.scene].pattern;
  }

  private changePattern(next: PatternName, visible: boolean) {
    if (next === this.pattern) return;
    this.patternFrom =
      this.sweep.value > 0.5 || !this.sweepTween?.isActive() ? this.pattern : this.patternFrom;
    this.pattern = next;
    this.sweepTween?.kill();
    if (!visible || this.reduced) {
      this.patternFrom = next;
      this.sweep.value = 0;
      return;
    }
    this.sweep.value = 0;
    this.sweepTween = gsap.to(this.sweep, {
      value: 1,
      duration: 1.5,
      ease: 'power2.inOut',
      onComplete: () => {
        this.patternFrom = this.pattern;
        this.sweep.value = 0;
        this.invalidate();
      },
    });
  }

  private measureClearings() {
    const { renderer } = this;
    if (!renderer) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const found: { area: number; rect: DOMRect; amount: number }[] = [];
    for (const element of this.clearings) {
      const rect = element.getBoundingClientRect();
      const seen = Math.min(rect.bottom, height) - Math.max(rect.top, 0);
      if (seen <= 0 || rect.width === 0) continue;
      found.push({ area: seen * rect.width, rect, amount: Number(element.dataset.clear || 1) });
    }
    found.sort((a, b) => b.area - a.area);
    renderer.clear.forEach((slot, i) => {
      const item = found[i];
      if (!item) {
        slot.amount = 0;
        return;
      }
      slot.x = (item.rect.left + item.rect.width / 2) / width;
      slot.y = 1 - (item.rect.top + item.rect.height / 2) / height;
      slot.halfWidth = item.rect.width / 2 / width;
      slot.halfHeight = item.rect.height / 2 / height;
      slot.amount = item.amount;
    });
  }

  private rakeUnderPointer() {
    const { renderer, pointer, state } = this;
    if (!renderer || !pointer || this.reduced) return;
    const target = renderer.pick(state, pointer.x, pointer.y);
    if (!target) return;
    const last = this.lastPoint;
    if (!last) {
      this.lastPoint = target;
      return;
    }
    // The rake is heavier than the hand, which also rounds the corners of a stroke.
    const next: [number, number] = [
      last[0] + (target[0] - last[0]) * 0.28,
      last[1] + (target[1] - last[1]) * 0.28,
    ];
    const length = Math.hypot(next[0] - last[0], next[1] - last[1]);
    if (length < 0.012) return;
    renderer.rake(last, next, state);
    this.lastPoint = next;
    this.onRake?.(Math.min(1, length * 6));
  }

  private watchSpeed(delta: number) {
    // Only judge consecutive frames, and give up resolution before smoothness.
    if (delta > 200) return;
    this.slowFrames = delta > 26 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 0.5);
    if (this.slowFrames > 24 && this.quality > 0.5) {
      this.quality = Math.max(0.5, this.quality - 0.17);
      this.slowFrames = 0;
      this.resize();
    }
  }

  private readonly frame = (_time: number, delta: number) => {
    const { renderer, state } = this;
    if (!renderer) return;
    let visible = false;
    for (const seen of this.windows.values()) visible ||= seen;

    const pattern = this.patternOverride ?? this.composeGoal();
    if (this.patternOverride) this.composeGoal();
    this.changePattern(pattern, visible && this.arrived);

    const ease = this.arrived && !this.reduced ? 1 - Math.exp((-delta / 1000) * 5.2) : 1;
    let moving = false;
    for (const key of KEYS) {
      const gap = this.goal[key] - state[key];
      if (Math.abs(gap) > 0.0004) {
        state[key] += gap * ease;
        moving = true;
      }
    }
    this.arrived = true;
    this.onHour?.(state.hour);
    if (!visible) {
      this.lastPoint = null;
      return;
    }

    if (window.scrollY !== this.scroll) {
      this.scroll = window.scrollY;
      this.dirty = true;
    }
    this.rakeUnderPointer();
    const alive =
      moving ||
      renderer.raking ||
      (this.sweepTween?.isActive() ?? false) ||
      gsap.isTweening(state) ||
      (state.dapple > 0.01 && !this.reduced);
    if (!alive && !this.dirty) return;
    // Drifting leaf shadow alone does not need every frame.
    const drifting =
      !this.dirty && !moving && !renderer.raking && !gsap.isTweening(state) && !this.sweepTween?.isActive();
    this.skip = drifting && !this.skip;
    if (this.skip) return;
    if (alive) this.watchSpeed(delta);
    this.dirty = false;
    const elapsed = (Math.min(delta, 50) / 1000) * (drifting ? 2 : 1);
    this.clock += elapsed;
    this.measureClearings();
    renderer.setPatterns(this.patternFrom, this.pattern, this.sweep.value);
    renderer.render(state, this.clock, elapsed);
    this.onReady?.();
    this.onReady = null;
  };
}

export const sand = new SandDirector();
