'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { ScrollRevealSection } from './scroll-reveal-section';
import { useTouchSwipe } from './use-touch-swipe';
import styles from './store-tiger-story.module.css';

type StoryPhoto = { src: string; alt: string; position: string; model?: string };
type ConservationStory = {
  title: string;
  detail: string;
  action: string;
  href: string;
  main: StoryPhoto;
  companion: StoryPhoto;
};

const conservationStories: ConservationStory[] = [
  {
    title: 'Shop for a wilder future.',
    detail: 'Wildinn gives 20% of its profits to wildlife conservation. Protecting tigers also protects the forests they share with countless other species.',
    action: 'See how Wildinn gives back',
    href: '#explore-the-wild',
    main: {
      src: '/lookbook/stream-clearing-mobile.webp',
      alt: 'A model wearing the mustard Tiger Trails Tee in a forest clearing',
      position: '54% 49%',
      model: '/lookbook/tiger-trails.webp',
    },
    companion: {
      src: '/field-rack/clearing-portrait.webp',
      alt: 'A model wearing the olive Glide Full Sleeve under a forest canopy',
      position: '47% 40%',
      model: '/lookbook/glide.webp',
    },
  },
  {
    title: 'Start with a seed.',
    detail: 'Every fulfilled Wildinn order includes one seed pack. Take a little of the outdoors home and grow something of your own.',
    action: 'Read our seed-pack promise',
    href: '/store/about',
    main: { src: '/forest/sowing-seed-v2.webp', alt: 'A hand sowing a seed in the soil', position: '67% 55%' },
    companion: { src: '/forest/planting-seedling.webp', alt: 'Gloved hands settling a young plant into the soil', position: '53% 59%' },
  },
];

const estimates = [
  { year: 2006, count: 1411 },
  { year: 2010, count: 1706 },
  { year: 2014, count: 2226 },
  { year: 2018, count: 2967 },
  { year: 2022, count: 3682 },
];

const formatCount = new Intl.NumberFormat('en-IN');
const countDuration = 1200;

function TigerPopulationEstimates() {
  const list = useRef<HTMLDListElement>(null);

  useEffect(() => {
    if (!list.current || !('IntersectionObserver' in window)) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const counters = list.current.querySelectorAll<HTMLSpanElement>('[data-population-counter]');
    const running = new Map<HTMLSpanElement, { count: number; startedAt: number }>();
    let frame = 0;

    function draw(now: number) {
      for (const [counter, { count, startedAt }] of running) {
        const progress = Math.min(1, Math.max(0, (now - startedAt) / countDuration));
        const eased = 1 - (1 - progress) ** 3;
        counter.textContent = formatCount.format(Math.floor(eased * count));
        if (progress === 1) running.delete(counter);
      }
      frame = running.size ? requestAnimationFrame(draw) : 0;
    }

    function finish() {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const [counter, { count }] of running) counter.textContent = formatCount.format(count);
      running.clear();
    }

    function updateMotion() {
      if (reducedMotion.matches) finish();
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .3) continue;
        const counter = entry.target as HTMLSpanElement;
        observer.unobserve(counter);
        if (reducedMotion.matches) continue;
        const count = Number(counter.dataset.populationCounter);
        running.set(counter, { count, startedAt: entry.time });
      }
      if (running.size && !frame) frame = requestAnimationFrame(draw);
    }, { threshold: .3 });

    counters.forEach(counter => observer.observe(counter));
    reducedMotion.addEventListener('change', updateMotion);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener('change', updateMotion);
      finish();
    };
  }, []);

  return (
    <dl className={styles.estimates} ref={list}>
      {estimates.map(({ year, count }) => {
        const formatted = formatCount.format(count);
        return (
          <div className={styles.estimate} key={year}>
            <dt>{year} survey</dt>
            <dd>
              <span className="sr-only">{formatted}</span>
              <span aria-hidden="true" data-population-counter={count}>{formatted}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function ConservationCarousel() {
  const [active, setActive] = useState(0);
  const story = conservationStories[active];
  const last = conservationStories.length - 1;

  function step(direction: -1 | 1) {
    setActive(current => Math.max(0, Math.min(last, current + direction)));
  }

  const swipe = useTouchSwipe({ onStep: step });

  return (
    <ScrollRevealSection className={styles.habitat} aria-label="Wildinn conservation stories" aria-roledescription="carousel">
      <div className={styles.habitatInner} {...swipe}>
        <div className={styles.habitatPhotos}>
          {(['main', 'companion'] as const).map(slot => (
            <div key={slot} className={styles.habitatPhoto}>
              {conservationStories.map((entry, index) => {
                const photo = entry[slot];
                return (
                  <div key={photo.src} className={styles.habitatFrame} data-active={active === index}
                    data-look={photo.model ? '' : undefined} aria-hidden={active !== index}>
                    <img className={styles.habitatScene} src={photo.src} alt={photo.model ? '' : photo.alt}
                      loading="lazy" decoding="async" draggable={false} style={{ objectPosition: photo.position }} />
                    {photo.model && <img className={styles.habitatModel} src={photo.model} alt={photo.alt}
                      loading="lazy" decoding="async" draggable={false} />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className={styles.habitatCopy}>
          <div className={styles.habitatSlide} role="group" aria-roledescription="slide" aria-label={`${active + 1} of ${conservationStories.length}`}>
            <h2 id="store-tiger-protection-title">{story.title}</h2>
            <p>{story.detail}</p>
            <Link className={styles.habitatAction} href={story.href}>{story.action} <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className={styles.habitatControls}>
            <button type="button" aria-label="Previous conservation story" aria-disabled={active === 0} onClick={() => step(-1)}>
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <span aria-hidden="true">{active + 1} / {conservationStories.length}</span>
            <button type="button" aria-label="Next conservation story" aria-disabled={active === last} onClick={() => step(1)}>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
          <p className={styles.habitatAnnouncement} role="status">{story.title} {active + 1} of {conservationStories.length}</p>
        </div>
      </div>
    </ScrollRevealSection>
  );
}

export function StoreTigerStory() {
  return (
    <>
      <ConservationCarousel />

      <ScrollRevealSection className={styles.population} aria-labelledby="store-tiger-population-title">
        <div className={styles.populationInner}>
          <header className={styles.populationIntro}>
            <h2 id="store-tiger-population-title">“Protect the tiger. <em>Protect its forest.</em>”</h2>
            <p>Estimated wild tiger populations from five nationwide surveys in India.</p>
          </header>
          <TigerPopulationEstimates />
          <a className={styles.citation} href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2076921&amp;lang=1&amp;reg=3">
            All India Tiger Estimation, Annexure I <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </ScrollRevealSection>
    </>
  );
}
