// Full-screen fade used by 'fade' camera transitions. Written directly to the
// DOM from the render loop to avoid React re-renders every frame.

let el: HTMLElement | null = null;

export const fade = {
  register(element: HTMLElement | null) {
    el = element;
  },
  set(opacity: number) {
    if (!el) return;
    const o = Math.max(0, Math.min(1, opacity));
    el.style.opacity = String(o);
    el.style.pointerEvents = o > 0.05 ? 'auto' : 'none';
  },
  get(): number {
    return el ? Number(el.style.opacity || 0) : 0;
  },
};
