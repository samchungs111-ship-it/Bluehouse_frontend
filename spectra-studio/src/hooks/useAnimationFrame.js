import { useEffect, useRef } from 'react';

/**
 * Runs `callback` on every animation frame while `active` is true.
 * Keeps the callback out of React's render cycle entirely -- callers
 * should mutate the DOM/canvas directly inside it rather than calling
 * setState, or high-frequency updates will thrash re-renders.
 */
export function useAnimationFrame(callback, active) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!active) return undefined;
    let rafId;
    const tick = () => {
      callbackRef.current();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active]);
}
