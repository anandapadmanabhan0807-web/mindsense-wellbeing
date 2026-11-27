/**
 * Motion & Origin-Awareness Utilities
 * Sets CSS custom properties (--origin-x, --origin-y) from pointer/tap events
 * so modals and popovers expand from where the user clicked/tapped.
 */
export function setMotionOrigin(event) {
  if (typeof document === 'undefined' || !event) return;
  const x = event.clientX ?? event.touches?.[0]?.clientX;
  const y = event.clientY ?? event.touches?.[0]?.clientY;
  if (typeof x === 'number' && typeof y === 'number') {
    document.documentElement.style.setProperty('--origin-x', `${x}px`);
    document.documentElement.style.setProperty('--origin-y', `${y}px`);
  }
}
