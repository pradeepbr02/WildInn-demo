'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type RefObject } from 'react';

export function useScrollReveal(sectionRef: RefObject<HTMLElement | null>) {
  const [phase, setPhase] = useState<'pending' | 'visible'>();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || motion.matches) return;
        setPhase('visible');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -32px 0px' },
    );

    const update = () => {
      observer.disconnect();
      const pending = !motion.matches && section.getBoundingClientRect().top >= window.innerHeight;
      setPhase(pending ? 'pending' : undefined);
      if (pending) observer.observe(section);
    };

    update();
    motion.addEventListener('change', update);
    return () => {
      motion.removeEventListener('change', update);
      observer.disconnect();
    };
  }, [sectionRef]);

  return phase;
}

export function ScrollRevealSection(props: ComponentPropsWithoutRef<'section'>) {
  const ref = useRef<HTMLElement>(null);
  const phase = useScrollReveal(ref);

  return <section {...props} ref={ref} data-scroll-reveal={phase} />;
}
