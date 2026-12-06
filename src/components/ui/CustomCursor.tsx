import { useEffect, useRef } from 'react';
import { useAtelier } from '../../context/AtelierContext';

/**
 * Zero-lag custom desktop pointer ring driven purely by requestAnimationFrame + translate3d
 * directly on the DOM node (zero React re-renders per mousemove frame).
 */
export function CustomCursor() {
  const { db } = useAtelier();
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ringRef.current;
    if (!el) return;

    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced || !db.flags.customCursor) {
      el.style.opacity = '0';
      return;
    }

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let hovering = false;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      const scale = hovering ? 1.75 : 1;
      el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${scale})`;
      el.style.opacity = visible ? '0.78' : '0';
      el.style.borderColor = hovering ? 'var(--accent-display)' : 'var(--ink)';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      const t = e.target as HTMLElement | null;
      hovering = Boolean(t?.closest('a, button, summary, [role="button"], input, select, textarea'));
    };

    const onLeave = () => {
      visible = false;
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [db.flags.customCursor]);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[9999] hidden lg:block w-5 h-5 rounded-full border-[1.5px] will-change-transform"
      style={{
        opacity: 0,
        transition: 'opacity 150ms ease, border-color 150ms ease',
      }}
    />
  );
}
