import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vite-plus/test";

afterEach(() => {
  cleanup();
});

class ResizeObserverStub implements ResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

globalThis.ResizeObserver = globalThis.ResizeObserver ?? ResizeObserverStub;

globalThis.matchMedia ??= (media: string): MediaQueryList =>
  Object.assign(new EventTarget(), {
    media,
    matches: false,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });

const noTracks: ReadonlyArray<never> = [];
for (const property of ["textTracks", "audioTracks"] as const) {
  const tracksByMedia = new WeakMap<HTMLMediaElement, EventTarget & Iterable<never>>();
  Object.defineProperty(HTMLMediaElement.prototype, property, {
    configurable: true,
    get(this: HTMLMediaElement) {
      const tracks =
        tracksByMedia.get(this) ??
        Object.assign(new EventTarget(), {
          length: 0,
          [Symbol.iterator]: () => noTracks[Symbol.iterator](),
        });
      tracksByMedia.set(this, tracks);
      return tracks;
    },
  });
}

Object.defineProperty(HTMLMediaElement.prototype, "play", {
  configurable: true,
  value: vi.fn().mockResolvedValue(undefined),
});

Object.defineProperty(HTMLMediaElement.prototype, "pause", {
  configurable: true,
  value: vi.fn(),
});
