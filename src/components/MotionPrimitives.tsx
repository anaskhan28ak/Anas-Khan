import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const PORTFOLIO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const useReliableReveal = (
  ref: React.RefObject<HTMLElement | null>,
  immediate = false
) => {
  const [revealed, setRevealed] = useState(immediate);
  const inView = useInView(ref, {
    once: true,
    amount: 0.01,
    margin: '100px 0px 100px 0px',
  });

  useEffect(() => {
    if (immediate || inView) {
      setRevealed(true);
      return;
    }

    const checkPosition = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Reveal proactively as element enters viewport or if already scrolled past
      if (rect.top < window.innerHeight * 1.06) {
        setRevealed(true);
      }
    };

    checkPosition();
    const timer = window.setTimeout(checkPosition, 160);
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
    };
  }, [ref, inView, immediate]);

  return revealed;
};

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-50 origin-left bg-gradient-to-r from-[#42e896] via-[#a7f3d0] to-[#42e896] shadow-[0_0_12px_rgba(66,232,150,0.8)] pointer-events-none"
      style={{ scaleX }}
    />
  );
};

interface ScrollWipeRevealProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
  duration?: number;
  className?: string;
  showSweep?: boolean;
  immediate?: boolean;
}

const getInitialOffset = (direction: 'left' | 'right' | 'up' | 'down') => {
  switch (direction) {
    case 'left':
      return { x: -28, y: 0 };
    case 'right':
      return { x: 28, y: 0 };
    case 'up':
      return { x: 0, y: 28 };
    case 'down':
      return { x: 0, y: -28 };
  }
};

const getCurtainExit = (direction: 'left' | 'right' | 'up' | 'down') => {
  switch (direction) {
    case 'left':
      return { x: '108%', y: '0%' };
    case 'right':
      return { x: '-108%', y: '0%' };
    case 'up':
      return { x: '0%', y: '-108%' };
    case 'down':
      return { x: '0%', y: '108%' };
  }
};

export const ScrollWipeReveal = ({
  children,
  direction = 'left',
  delay = 0,
  duration = 0.68,
  className = '',
  showSweep = true,
  immediate = false,
}: ScrollWipeRevealProps) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const shouldReveal = useReliableReveal(triggerRef, immediate);

  const initialOffset = getInitialOffset(direction);
  const curtainExit = getCurtainExit(direction);
  const isHorizontal = direction === 'left' || direction === 'right';

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      <motion.div
        initial={{
          opacity: 0,
          x: initialOffset.x,
          y: initialOffset.y,
        }}
        animate={
          shouldReveal
            ? {
                opacity: 1,
                x: 0,
                y: 0,
              }
            : {
                opacity: 0,
                x: initialOffset.x,
                y: initialOffset.y,
              }
        }
        transition={{
          duration: duration * 0.9,
          delay,
          ease: PORTFOLIO_EASE,
        }}
        className={`relative w-full h-full ${
          showSweep ? 'overflow-hidden rounded-2xl sm:rounded-3xl' : ''
        }`}
      >
        {children}

        {showSweep && (
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%', y: '0%', opacity: 0.95 }}
            animate={
              shouldReveal
                ? {
                    x: curtainExit.x,
                    y: curtainExit.y,
                    opacity: [0.95, 0.9, 0],
                  }
                : { x: '0%', y: '0%', opacity: 0.95 }
            }
            transition={{
              duration,
              delay,
              ease: PORTFOLIO_EASE,
            }}
            className="pointer-events-none absolute inset-0 z-20 bg-[#070b09]"
          >
            {/* Luminous emerald wipe edge */}
            <div
              className={`absolute ${
                isHorizontal
                  ? direction === 'left'
                    ? 'left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#42e896]/40 via-[#42e896]/15 to-transparent border-l-2 border-[#42e896]/80'
                    : 'right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#42e896]/40 via-[#42e896]/15 to-transparent border-r-2 border-[#42e896]/80'
                  : direction === 'up'
                    ? 'bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#42e896]/40 via-[#42e896]/15 to-transparent border-b-2 border-[#42e896]/80'
                    : 'top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#42e896]/40 via-[#42e896]/15 to-transparent border-t-2 border-[#42e896]/80'
              }`}
            />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

interface SlideRevealProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  immediate?: boolean;
}

export const SlideReveal = ({
  children,
  direction = 'up',
  distance = 34,
  delay = 0,
  duration = 0.58,
  className = '',
  immediate = false,
}: SlideRevealProps) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const shouldReveal = useReliableReveal(triggerRef, immediate);

  const getInitial = () => {
    switch (direction) {
      case 'left':
        return { x: -distance, y: 0, opacity: 0 };
      case 'right':
        return { x: distance, y: 0, opacity: 0 };
      case 'up':
        return { x: 0, y: distance, opacity: 0 };
      case 'down':
        return { x: 0, y: -distance, opacity: 0 };
    }
  };

  return (
    <div ref={triggerRef} className={className}>
      <motion.div
        initial={getInitial()}
        animate={shouldReveal ? { x: 0, y: 0, opacity: 1 } : getInitial()}
        transition={{
          duration,
          delay,
          ease: PORTFOLIO_EASE,
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
};

interface ParallaxShowcaseProps {
  children: React.ReactNode;
  className?: string;
}

export const ParallaxShowcase = ({
  children,
  className = '',
}: ParallaxShowcaseProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 0.5, 1], [12, 0, -12]);

  return (
    <div ref={containerRef} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
};
