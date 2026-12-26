import { type MouseEvent, useEffect, useEffectEvent } from "react";

/** Handles Escape globally and returns the click-away handler for the page root. */
export function useDismiss(onEscape: () => void, onClickAway: () => void) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onEscape();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // React's onClick (rather than a document listener) also fires for taps on empty space in iOS Safari
  return (event: MouseEvent) => {
    if (!(event.target as Element).closest("[data-card]")) onClickAway();
  };
}
