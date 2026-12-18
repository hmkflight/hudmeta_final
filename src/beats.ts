// Text timelines. Each one is one unit long and is scrubbed by its beat's pinned scroll range.
// Text repeats, in small, the camera move it arrives with.
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

const IN = 0.05;
const OUT = 0.74;
const q = <T extends Element = HTMLElement>(root: Element, sel: string) => Array.from(root.querySelectorAll<T>(sel));

const rollIn = (tl: gsap.core.Timeline, root: Element, at: number, dur = 0.26) => {
  const strips = q(root, '.roll__s');
  if (!strips.length) return;
  tl.fromTo(strips, { yPercent: (_i, el: HTMLElement) => Number(el.dataset.k) * 100 }, { yPercent: 0, duration: dur, ease: 'power3.out', stagger: dur * 0.12 }, at);
};

type Maker = (view: HTMLElement, tl: gsap.core.Timeline) => void;

const makers: Maker[] = [
  // 0 push in: the headline grows toward the visitor and clears
  (v, tl) => {
    tl.fromTo(q(v, '.b0__h'), { scale: 1, opacity: 1, transformOrigin: '0% 100%' }, { scale: 1.09, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.42);
    tl.fromTo(q(v, '.b0__label, .b0__rule'), { opacity: 1 }, { opacity: 0, duration: 0.2, ease: 'none' }, 0.42);
  },
  // 1 crane: lines hinge up off their baselines, the way the page does
  (v, tl) => {
    const s = new SplitText(q(v, '.display'), { type: 'lines' });
    tl.fromTo(s.lines, { rotationX: -92, opacity: 0, transformOrigin: '50% 100%', transformPerspective: 900 }, { rotationX: 0, opacity: 1, duration: 0.2, stagger: { each: 0.035, from: 'end' }, ease: 'power3.out' }, IN);
    tl.fromTo(q(v, '.label, .body'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.16, stagger: 0.05, ease: 'power3.out' }, IN + 0.1);
    tl.to(q(v, '.b1__copy'), { x: -90, opacity: 0, duration: 0.2, ease: 'power2.in' }, OUT);
  },
  // 2 truck: words slide in along the direction of travel, then the diagram draws step by step
  (v, tl) => {
    const wide = window.matchMedia('(min-width: 768px)').matches;
    const s = new SplitText(q(v, '.display'), { type: 'words' });
    tl.fromTo(q(v, '.label'), { opacity: 0 }, { opacity: 1, duration: 0.08, ease: 'none' }, 0.02);
    tl.fromTo(s.words, { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.14, stagger: 0.012, ease: 'power3.out' }, 0.03);
    tl.fromTo(q(v, '.steps__line'), wide ? { scaleX: 0 } : { scaleY: 0 }, { ...(wide ? { scaleX: 1 } : { scaleY: 1 }), duration: 0.44, ease: 'none' }, 0.16);
    q(v, '.steps li').forEach((li, i) => {
      const at = 0.16 + i * 0.1;
      tl.fromTo(li, { opacity: 0 }, { opacity: 1, duration: 0.05, ease: 'none' }, at);
      rollIn(tl, li, at, 0.1);
      tl.fromTo(q(li, 'span:not([class])'), { x: 26, opacity: 0 }, { x: 0, opacity: 1, duration: 0.09, ease: 'power3.out' }, at + 0.02);
    });
    tl.to(q(v, '.b2__head, .steps'), { y: -60, opacity: 0, duration: 0.12, stagger: 0.02, ease: 'power2.in' }, 0.86);
  },
  // 3 pass-through: the line arrives from depth and leaves past the visitor
  (v, tl) => {
    const c = q(v, '.b3__copy');
    tl.fromTo(c, { scale: 0.5, opacity: 0, transformOrigin: '0% 50%' }, { scale: 1, opacity: 1, duration: 0.26, ease: 'power3.out' }, IN + 0.02);
    tl.to(c, { scale: 1.5, opacity: 0, duration: 0.2, ease: 'power2.in' }, OUT);
  },
  // 4 dolly zoom: the numerals roll into place while the room stretches
  (v, tl) => {
    tl.fromTo(q(v, '.b4__label'), { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, IN);
    tl.fromTo(q(v, '.price'), { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'none' }, IN);
    rollIn(tl, v, IN, 0.3);
    tl.fromTo(q(v, '.b4__unit .lead'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.12, ease: 'power3.out' }, 0.3);
    tl.fromTo(q(v, '.b4__rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: 'power3.out' }, 0.32);
    tl.to(q(v, '.price, .b4__unit, .b4__label'), { y: -110, opacity: 0, duration: 0.2, stagger: 0.02, ease: 'power2.in' }, OUT);
  },
  // 5 locked off: nothing flies. The list steps in, one line per notch of scroll
  (v, tl) => {
    const s = new SplitText(q(v, '.display'), { type: 'lines', mask: 'lines' });
    tl.fromTo(q(v, '.label:not([for])'), { opacity: 0 }, { opacity: 1, duration: 0.08, ease: 'none' }, IN);
    tl.fromTo(s.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.16, stagger: 0.03, ease: 'power3.out' }, IN);
    tl.fromTo(q(v, '.stage__ui'), { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, 0.16);
    q(v, '.incl li').forEach((li, i) => {
      const at = 0.24 + i * 0.1;
      tl.fromTo(q(li, 'i'), { scaleX: 0 }, { scaleX: 1, duration: 0.06, ease: 'power3.out' }, at);
      tl.fromTo(q(li, 'span'), { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.08, ease: 'power3.out' }, at + 0.01);
    });
    tl.to(q(v, '.b5__copy, .stage__ui'), { y: 70, opacity: 0, duration: 0.16, ease: 'power2.in' }, 0.8);
  },
  // 6 orbit: the block swings in on its right edge and out on its left
  (v, tl) => {
    const c = q(v, '.b6__copy');
    tl.fromTo(c, { rotationY: -42, x: 80, opacity: 0, transformOrigin: '100% 50%', transformPerspective: 1100 }, { rotationY: 0, x: 0, opacity: 1, duration: 0.24, ease: 'power3.out' }, IN);
    rollIn(tl, v, IN + 0.1, 0.22);
    tl.to(c, { rotationY: 36, x: -80, opacity: 0, duration: 0.2, ease: 'power2.in' }, OUT);
  },
  // 7 pull back: the heading settles from large as the ground falls away
  (v, tl) => {
    tl.fromTo(q(v, '.display'), { scale: 1.4, opacity: 0, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, duration: 0.26, ease: 'power3.out' }, IN);
    tl.fromTo(q(v, '.b7__lead, .b7__label'), { opacity: 0 }, { opacity: 1, duration: 0.14, stagger: 0.08, ease: 'none' }, IN + 0.08);
    tl.to(q(v, '.b7__copy'), { scale: 1.22, opacity: 0, transformOrigin: '0% 100%', duration: 0.2, ease: 'power2.in' }, OUT);
  },
  // 8 descent: lines land from above and stay
  (v, tl) => {
    const s = new SplitText(q(v, '.display'), { type: 'lines', mask: 'lines' });
    tl.fromTo(q(v, '.label'), { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, IN);
    tl.fromTo(s.lines, { yPercent: -110 }, { yPercent: 0, duration: 0.22, stagger: 0.04, ease: 'power3.out' }, IN);
    tl.fromTo(q(v, '.email, .style-line'), { y: -46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: 'power3.out' }, IN + 0.1);
    tl.fromTo(q(v, '.b8__act > *'), { y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18, stagger: 0.04, ease: 'power3.out' }, IN + 0.2);
  },
];

export function makeTimeline(index: number, view: HTMLElement): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });
  makers[index]?.(view, tl);
  tl.set({}, {}, 1);
  return tl;
}

/** The opening: under two seconds, time driven, then scroll takes over. */
export function playIntro(instant: boolean): void {
  const lines = document.querySelectorAll('.b0__h .li');
  const rest = document.querySelectorAll('.b0__label, .hdr > *, .rail');
  const rule = document.querySelectorAll('.b0__rule');
  const mark = document.querySelectorAll('.mark__svg rect');
  if (instant) return;
  gsap.fromTo(lines, { yPercent: 108 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.09, delay: 0.12 });
  // inline styles are removed at the end so later rules (the library, the paper footer) can hide these again
  gsap.fromTo(rest, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'none', stagger: 0.06, delay: 0.5, clearProps: 'opacity' });
  gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.out', delay: 0.7 });
  gsap.fromTo(mark, { scaleX: (_i, el: Element) => (el.classList.contains('dx') ? 0 : 1), scaleY: (_i, el: Element) => (el.classList.contains('dy') ? 0 : 1), transformOrigin: (_i, el: Element) => (el.classList.contains('dy--b') ? '50% 100%' : el.classList.contains('dx--r') ? '100% 50%' : '0% 0%') },
    { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05, delay: 0.3, clearProps: 'transform' });
}
