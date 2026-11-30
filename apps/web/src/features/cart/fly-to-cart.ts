const targetSelector = '[data-cart-target]';
const size = 56;

// Plain WAAPI rather than Motion: the ghost lives outside React for ~0.7s.
// X and Y run on separate elements with different easing to draw an arc.
export function flyToCart(from: HTMLElement, imageSrc?: string) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = document.querySelector<HTMLElement>(targetSelector);
  if (!target) return;

  const start = from.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const dx = end.left + end.width / 2 - (start.left + start.width / 2);
  const dy = end.top + end.height / 2 - (start.top + start.height / 2);

  // A manual popover joins the top layer, so the ghost also flies above an
  // open modal <dialog> (product preview) instead of under its backdrop.
  const track = document.createElement('div');
  track.popover = 'manual';
  Object.assign(track.style, {
    position: 'fixed',
    inset: 'auto',
    left: `${start.left + start.width / 2 - size / 2}px`,
    top: `${start.top + start.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    margin: '0',
    padding: '0',
    border: '0',
    background: 'transparent',
    overflow: 'visible',
    zIndex: '60',
    pointerEvents: 'none',
  });

  const ghost = document.createElement(imageSrc ? 'img' : 'span');
  if (ghost instanceof HTMLImageElement && imageSrc) {
    ghost.src = imageSrc;
    ghost.alt = '';
  }
  Object.assign(ghost.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '999px',
    border: '2px solid var(--color-background)',
    background: 'var(--color-brand-purple)',
    boxShadow: '0 10px 24px -10px rgb(92 34 67 / 0.6)',
  });

  track.append(ghost);
  document.body.append(track);
  track.showPopover?.();

  const duration = 700;
  track.animate(
    [{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }],
    { duration, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' },
  );
  const flight = ghost.animate(
    [
      { transform: 'translateY(0) scale(1)', opacity: 1 },
      { transform: `translateY(${dy}px) scale(0.3)`, opacity: 0.6 },
    ],
    { duration, easing: 'cubic-bezier(0.2, -0.6, 0.6, 1)', fill: 'forwards' },
  );

  flight.oncancel = () => track.remove();
  flight.onfinish = () => {
    track.remove();
    target.animate(
      [
        { transform: 'rotate(0)' },
        { transform: 'rotate(-14deg) scale(1.15)' },
        { transform: 'rotate(10deg) scale(1.1)' },
        { transform: 'rotate(0)' },
      ],
      { duration: 450, easing: 'ease-out' },
    );
  };
}
