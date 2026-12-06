import { ReactNode, useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Fixed top-edge scroll progress hairline (GPU scaleX only — zero layout cost).
 */
export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-display)] to-[#38bdf8] pointer-events-none"
      style={{ scaleX }}
    />
  );
}

/**
 * Smooth GPU vertical parallax wrapper for photography frames.
 */
export function ParallaxFrame({
  children,
  className = '',
  offset = 22,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const y = useSpring(rawY, { stiffness: 160, damping: 28, mass: 0.45 });

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={{ y, transform: 'translateZ(0)' }}
        className="w-full h-[112%] -mt-[6%] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cinematic scroll-linked aperture scale expansion for featured case study media.
 */
export function IrisApertureFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  const rawScale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const rawOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.68, 0.92, 1]);
  const scale = useSpring(rawScale, { stiffness: 180, damping: 28 });

  return (
    <motion.div
      ref={ref}
      style={{ scale, opacity: rawOpacity, transform: 'translateZ(0)' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-driven subtle tilt/straighten perspective stage for editorial posters.
 */
export function ScrollTiltedStage({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const rawRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-2.2, 0, 1.2]);
  const rawY = useTransform(scrollYProgress, [0, 0.5, 1], [28, 0, -18]);
  const rotate = useSpring(rawRotate, { stiffness: 160, damping: 26 });
  const y = useSpring(rawY, { stiffness: 160, damping: 26 });

  return (
    <motion.div
      ref={ref}
      style={{ rotate, y, transform: 'translateZ(0)' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth GPU vertical glide reveal for display headings & section headers (never crops text).
 */
export function MaskReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.2, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.56, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Cinematic section entrance wrapper — palpable smooth rise & settle on scroll.
 */
export function CinematicSection({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.2, y: 24, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Pointer-tracked radial glow border & surface highlight (zero React re-renders).
 */
export function InteractiveSpotlightCard({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(() => {
        if (cardRef.current) {
          cardRef.current.style.setProperty('--mx', `${x.toFixed(0)}px`);
          cardRef.current.style.setProperty('--my', `${y.toFixed(0)}px`);
          cardRef.current.style.setProperty('--spot-op', '1');
        }
        rafRef.current = 0;
      });
    }
  };

  const onLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.setProperty('--spot-op', '0');
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative overflow-hidden ${className}`}
      style={{
        ['--mx' as string]: '50%',
        ['--my' as string]: '50%',
        ['--spot-op' as string]: '0',
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-op)',
          background:
            'radial-gradient(420px circle at var(--mx) var(--my), color-mix(in oklab, var(--accent) 9%, transparent), transparent 65%)',
        }}
      />
      {children}
    </div>
  );
}

/**
 * Lightweight GPU cursor magnetism for primary interactive buttons on fine-pointer desktops.
 */
export function MagneticWrap({
  children,
  strength = 5,
  className = '',
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24 });
  const springY = useSpring(y, { stiffness: 320, damping: 24 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Non-hiding GPU reveal block kept for backward compatibility across secondary views.
 */
export function RevealLine({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <MaskReveal delay={delay} className={className}>
      {children}
    </MaskReveal>
  );
}

/**
 * Zero-re-render animated numeral counter updating DOM textContent via Motion animate().
 */
export function CountUpMetric({ target }: { target: number }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      el.textContent = String(target);
      return;
    }

    el.textContent = '0';

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          animate(0, target, {
            duration: 1.05,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
              if (spanRef.current) {
                spanRef.current.textContent = String(Math.round(latest));
              }
            },
          });
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target]);

  return <span ref={spanRef}>{target}</span>;
}
