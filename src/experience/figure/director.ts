import { type ConcernId, type Place } from '@/content/procedures';
import { gsap } from '@/lib/gsap';
import { type FigureRenderer } from './renderer';
import { blend, KEYS, type Pose, scenes, STACKED, type StopName, tabPose, viewPose, views } from './scenes';
import { type FigureState, PORTRAIT } from './state';

/** A camera position tied to a place on the page. */
export interface Stop {
  scene: StopName;
  /** Document offset in pixels at which the scene is fully composed. */
  at: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Pixel budgets, so a large screen does not cost more than a small one can give. */
const BUDGET = { landscape: 3_200_000, portrait: 1_300_000 };

/** How far the camera leans in when a procedure is pointed at on the tabs. */
const LEAN = 0.62;

/** How long the portrait takes to become the full figure, in milliseconds. */
const CHANGE = 800;

/**
 * Choreographs the figure. Pages say where the camera should be at each scroll
 * position; the director eases towards it and draws only when something changed.
 */
class FigureDirector {
  readonly state: FigureState = {
    ...scenes.hero.landscape,
    markX: 0,
    markY: 0,
    markZ: 0,
    markRadius: 0.03,
    markStrength: 0,
  };

  private renderer: FigureRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private stops: Stop[] = [];
  private held: Place | null = null;
  private tab: ConcernId = 'face';
  private place: Place | null = null;
  private goal: Pose = scenes.hero.landscape;

  /** A change of view starts from wherever the camera is and glides to the new one. */
  private glide = { value: 1 };
  private from: Pose = scenes.hero.landscape;
  private pointing: gsap.core.Tween | null = null;
  private marking: gsap.core.Timeline | null = null;

  private windows = new Map<HTMLElement, boolean>();
  private observer: IntersectionObserver | null = null;
  private visible = false;
  private reduced = false;
  private dirty = true;
  private arrived = false;
  private quality = 1;
  private slowFrames = 0;
  private pointer = 0;
  private sway = 0;
  private clock = 0;
  private scroll = -1;
  private skip = false;

  /** Called once, after the first frame is on the canvas. */
  onReady: (() => void) | null = null;

  attach(canvas: HTMLCanvasElement, renderer: FigureRenderer, reduced: boolean) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.reduced = reduced;
    this.arrived = false;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) this.windows.set(entry.target as HTMLElement, entry.isIntersecting);
        this.look();
      },
      { rootMargin: '10% 0px' },
    );
    for (const element of this.windows.keys()) this.observer.observe(element);
    this.resize();
    gsap.ticker.add(this.frame);
  }

  detach() {
    gsap.ticker.remove(this.frame);
    this.marking?.progress(1).kill();
    gsap.killTweensOf(this.glide);
    this.observer?.disconnect();
    this.observer = null;
    this.renderer = null;
    this.canvas = null;
  }

  invalidate() {
    this.dirty = true;
  }

  get portrait() {
    return window.innerWidth / window.innerHeight < PORTRAIT;
  }

  /** True while the page asks for more than the portrait. */
  get wantsBody() {
    return scenes[this.held ? views[this.held].tab : this.tab].landscape.body > 0;
  }

  /** The full figure has arrived. Until then its views show the portrait. */
  complete() {
    if (this.wantsBody) this.depart(1.7);
    this.invalidate();
  }

  resize() {
    if (!this.canvas || !this.renderer) return;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const budget = this.portrait ? BUDGET.portrait : BUDGET.landscape;
    const density = Math.min(window.devicePixelRatio, 2, Math.sqrt(budget / (width * height)));
    const scale = density * this.quality;
    this.renderer.resize(width * scale, height * scale);
    this.invalidate();
  }

  /* ---------- what pages ask for ---------- */

  /** Follow the scroll position through a list of scenes. */
  follow(stops: Stop[]) {
    if (this.held) {
      this.depart(1.6);
      this.held = null;
      this.mark(null);
    }
    this.stops = [...stops].sort((a, b) => a.at - b.at);
    this.invalidate();
  }

  /** Hold the view of one procedure, for pages without a scroll narrative. */
  hold(place: Place) {
    if (this.held !== place) this.depart(1.8);
    this.held = place;
    this.place = null;
    this.stops = [];
    this.mark(place);
    this.invalidate();
  }

  /** Open one of the tabs. */
  choose(tab: ConcernId) {
    this.pointing?.kill();
    this.depart(1.7);
    this.tab = tab;
    this.place = null;
    this.mark(null);
  }

  /** Lean towards the place a procedure concerns, or back again. */
  point(place: Place | null) {
    this.pointing?.kill();
    // A short wait, so running down a list does not throw the camera about.
    this.pointing = gsap.delayedCall(place ? 0.09 : 0.24, () => {
      if (place === this.place) return;
      if (place && scenes[views[place].tab].landscape.body > 0 && !this.renderer?.complete) return;
      this.depart(1.15);
      this.place = place;
      this.mark(place);
    });
  }

  private depart(duration: number) {
    gsap.killTweensOf(this.glide);
    this.from = { ...this.goal };
    if (this.reduced || !this.visible || !this.arrived) {
      this.glide.value = 1;
    } else {
      this.glide.value = 0;
      gsap.to(this.glide, { value: 1, duration, ease: 'power2.inOut' });
    }
    this.invalidate();
  }

  private mark(place: Place | null) {
    const { state } = this;
    const mark = place ? views[place].mark : undefined;
    const [markX, markY, markZ, markRadius] = mark ?? [0, 0, 0, 0];
    this.marking?.kill();
    this.marking = null;
    if (this.reduced || !this.arrived) {
      Object.assign(state, mark && { markX, markY, markZ, markRadius }, { markStrength: mark ? 1 : 0 });
      return;
    }
    this.marking = gsap.timeline({ onUpdate: () => this.invalidate() });
    if (state.markStrength > 0) {
      this.marking.to(state, { markStrength: 0, duration: 0.3, ease: 'power2.out' });
    }
    if (!mark) return;
    this.marking
      .set(state, { markX, markY, markZ, markRadius: markRadius * 1.5 }, '>0.25')
      .to(state, { markStrength: 1, markRadius, duration: 0.9, ease: 'power3.out' });
  }

  addWindow(element: HTMLElement) {
    this.windows.set(element, true);
    this.observer?.observe(element);
    this.look();
    return () => {
      this.windows.delete(element);
      this.observer?.unobserve(element);
      this.look();
    };
  }

  /** Only one stage shows at a time. The other one's canvas is hidden in CSS. */
  private look() {
    this.visible = [...this.windows.values()].some(Boolean);
    document.documentElement.toggleAttribute('data-figure-view', this.windows.size > 0 && this.visible);
    this.invalidate();
  }

  /** -1 to 1 across the window. She turns a little towards the visitor. */
  attend(x: number) {
    this.pointer = x;
  }

  /* ---------- every frame ---------- */

  private get waiting() {
    return this.wantsBody && !this.renderer?.complete;
  }

  private open(): Pose {
    const base = tabPose(this.waiting ? 'face' : this.tab, window.innerWidth, window.innerHeight);
    if (this.waiting) return base;
    const chosen = this.place ? views[this.place] : null;
    if (!chosen?.pose || !this.place) return base;
    const close = { ...viewPose(this.place, this.portrait), ...chosen.pose, mist: base.mist };
    const stacked = this.portrait || window.innerWidth < STACKED;
    if (stacked) close.distance = base.distance * 0.8;
    // Closer, she is wider, and gives up a little room so the clock stays clear.
    const there = { ...close, shiftX: base.shiftX - (stacked ? 0 : 0.1), shiftY: base.shiftY };
    return chosen.tab === this.tab ? blend(base, there, LEAN) : there;
  }

  private compose(): Pose {
    if (this.held) return viewPose(this.waiting ? 'cheeks' : this.held, this.portrait);
    const { stops } = this;
    const view = this.portrait ? 'portrait' : 'landscape';
    const pose = (name: StopName) => (name === 'concerns' ? this.open() : scenes[name][view]);
    const first = stops[0];
    if (!first) return this.goal;
    const y = window.scrollY;
    let index = 0;
    while (index < stops.length - 1 && y >= (stops[index + 1]?.at ?? Infinity)) index++;
    const from = stops[index] ?? first;
    const to = stops[index + 1];
    if (!to || y <= from.at || to.scene === from.scene) return pose(from.scene);
    const raw = (y - from.at) / Math.max(1, to.at - from.at);
    if (this.reduced) return pose(raw < 0.5 ? from.scene : to.scene);
    return blend(pose(from.scene), pose(to.scene), smooth(raw));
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
    if (!this.visible) {
      // Out of sight she may change places unseen.
      this.arrived = false;
      return;
    }
    const target = this.compose();
    this.goal = this.glide.value < 1 ? blend(this.from, target, this.glide.value) : target;

    const ease = this.arrived && !this.reduced ? 1 - Math.exp((-delta / 1000) * 6.5) : 1;
    let moving = this.glide.value < 1;
    // She is the portrait or the full figure, never left in between: the change runs in its own time,
    // wherever the scroll stops. It happens while the camera is close, where the portrait fills the frame.
    const whole = this.goal.body > 0.15 ? 1 : 0;
    if (state.body !== whole) {
      const step = this.arrived && !this.reduced ? delta / CHANGE : 1;
      state.body = whole ? Math.min(1, state.body + step) : Math.max(0, state.body - step);
      moving = true;
    }
    for (const key of KEYS) {
      if (key === 'body') continue;
      const gap = this.goal[key] - state[key];
      if (Math.abs(gap) > 0.0002) {
        state[key] += gap * ease;
        moving = true;
      }
    }
    this.arrived = true;

    if (window.scrollY !== this.scroll) {
      this.scroll = window.scrollY;
      this.dirty = true;
    }
    const marking = this.marking?.isActive() ?? false;
    const idle = state.idle > 0.01 && !this.reduced;
    if (!moving && !marking && !idle && !this.dirty) return;
    // Her slow, idle turn alone does not need every frame.
    const resting = idle && !moving && !marking && !this.dirty;
    this.skip = resting && !this.skip;
    if (this.skip) return;
    this.watchSpeed(delta);
    this.dirty = false;
    if (idle) {
      const elapsed = (Math.min(delta, 50) / 1000) * (resting ? 2 : 1);
      this.clock += elapsed;
      const wish = this.pointer * 3.2 + Math.sin(this.clock * 0.42) * 1.5;
      this.sway += (wish * state.idle - this.sway) * (1 - Math.exp(-elapsed * 1.6));
    }
    renderer.render(state, this.reduced ? 0 : this.sway);
    this.onReady?.();
    this.onReady = null;
  };
}

export const figure = new FigureDirector();
