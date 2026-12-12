'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { ForestDepth } from '@/shared/forest-depth';
import entry from '@/app/entry.module.css';
import styles from './wildlife-encounter.module.css';

const chapters = [
  { name: 'Forest trail', species: '', at: 0, src: '/forest/forest-to-cave-poster.webp', focus: '50% 50%' },
  { name: 'Leopard', species: 'Panthera pardus', at: 0.44, src: '/safari/img/pexels-lorenzo-boldorini-134457203-29707600.webp', focus: '65% 44%' },
  { name: 'Asian elephant', species: 'Elephas maximus', at: 0.66, src: '/safari/img/pexels-roopsarkar-12053043.webp', focus: '65% 42%' },
  { name: 'Tiger', species: 'Panthera tigris', at: 0.88, src: '/safari/img/hero-bandipur.webp', focus: '57% 42%' },
];
const motionScene = '(prefers-reduced-motion: no-preference) and (min-height: 560px)';
const clamp = (value: number) => Math.max(0, Math.min(1, value));
function ramp(value: number, start: number, end: number) {
  const fraction = clamp((value - start) / (end - start));
  return fraction * fraction * (3 - 2 * fraction);
}

export function WildlifeEncounter({ children }: { children: ReactNode }) {
  const trail = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const trunk = useRef<HTMLImageElement>(null);
  const planes = useRef<Array<HTMLDivElement | null>>([]);
  const [chapter, setChapter] = useState(0);
  const [photoCount, setPhotoCount] = useState(0);

  useEffect(() => {
    const track = trail.current;
    const viewport = stage.current;
    const video = film.current;
    const tree = trunk.current;
    if (!track || !viewport || !video || !tree) return;
    const media = matchMedia(motionScene);
    const connection = navigator as Navigator & { connection?: { saveData?: boolean } };
    let frame = 0;
    let visible = false;
    let wantedTime = 0;
    let active = -1;
    let queuedThrough = 0;

    // Decode one seek at a time. On a fast fling, go directly to the newest frame.
    function seek() {
      if (!visible || !media.matches || !video || video.seeking || video.readyState < 1) return;
      if (Math.abs(video.currentTime - wantedTime) > 0.07) video.currentTime = wantedTime;
    }
    function draw() {
      frame = 0;
      if (!track || !viewport || !tree || !media.matches) return;
      const bounds = track.getBoundingClientRect();
      const travel = clamp(-bounds.top / Math.max(1, bounds.height - viewport.offsetHeight));
      const approach = clamp(travel / 0.45);
      // The first 9.4 seconds are the uninterrupted woodland tracking shot.
      wantedTime = approach * 9.4;
      seek();
      viewport.style.setProperty('--forest-push', String(1 + approach * 0.11));
      viewport.style.setProperty('--canopy-push', String(1 + approach * 0.38));
      viewport.style.setProperty('--exit', String(ramp(travel, 0.86, 1)));
      const encounter = ramp(travel, 0.31, 0.41);
      viewport.style.setProperty('--encounter', String(encounter));
      let next = 0;
      let upcoming = 0;
      let trunkPosition = 1.55;
      for (let index = 1; index < chapters.length; index++) {
        const stop = chapters[index].at;
        const sweep = ramp(travel, stop - 0.165, stop + 0.045);
        const edge = 1.46 - sweep * 1.92;
        const depth = clamp((travel - stop + 0.12) / 0.32);
        const layer = planes.current[index];
        if (layer) {
          layer.style.setProperty('--opening', Math.min(100, Math.max(0, edge * 100)) + '%');
          layer.style.setProperty('--animal-depth', String(1.04 + depth * 0.12));
        }
        if (sweep > 0 && sweep < 1) {
          trunkPosition = edge;
          upcoming = index;
        }
        if (edge < .42) next = index;
      }
      tree.style.setProperty('--trunk-x', String(trunkPosition));
      // Queue the next exposure before its foreground tree enters the frame.
      const preload = Math.min(chapters.length - 1, Math.max(upcoming, next + 1));
      if (preload > queuedThrough) {
        queuedThrough = preload;
        setPhotoCount((count) => Math.max(count, preload));
      }
      if (next !== active) {
        active = next;
        setChapter(next);
      }
    }
    function schedule() {
      if (visible && media.matches && !frame) frame = requestAnimationFrame(draw);
    }
    function configure() {
      if (!track || !video) return;
      track.dataset.follow = String(media.matches);
      active = -1;
      if (media.matches) {
        if (visible && !connection.connection?.saveData && !video.hasAttribute('src')) {
          video.src = '/forest/forest-to-cave.mp4';
        }
        schedule();
      } else {
        setChapter(0);
        if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.load();
        }
      }
    }
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) configure();
    }, { rootMargin: '100px 0px' });
    inView.observe(track);
    const resize = new ResizeObserver(schedule);
    resize.observe(viewport);
    configure();
    media.addEventListener('change', configure);
    window.addEventListener('scroll', schedule, { passive: true });
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('seeked', seek);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      inView.disconnect();
      media.removeEventListener('change', configure);
      window.removeEventListener('scroll', schedule);
      video.removeEventListener('loadedmetadata', seek);
      video.removeEventListener('seeked', seek);
    };
  }, []);

  function visit(index: number) {
    const track = trail.current;
    const viewport = stage.current;
    if (!track || !viewport) return;
    setPhotoCount((count) => Math.max(count, index));
    if (track.dataset.follow === 'true') {
      const distance = track.offsetHeight - viewport.offsetHeight;
      const top = window.scrollY + track.getBoundingClientRect().top + distance * chapters[index].at;
      window.scrollTo({ top, behavior: 'smooth' });
    } else {
      setChapter(index);
    }
  }

  const current = chapters[chapter];
  return (
    <section ref={trail} className={styles.journey} aria-labelledby="entry-title">
      <div ref={stage} className={entry.hero + ' ' + styles.stage} data-chapter={chapter}>
        <div className={styles.scenery} aria-hidden="true">
          <div className={styles.woodland}>
            <img className={styles.poster} src={chapters[0].src} alt="" fetchPriority="high" />
            <video ref={film} muted playsInline preload="auto" className={styles.film}
              onLoadedData={(event) => { event.currentTarget.dataset.ready = 'true'; }}
              onEmptied={(event) => { delete event.currentTarget.dataset.ready; }}
              onError={(event) => { delete event.currentTarget.dataset.ready; }} />
          </div>
          {chapters.slice(1).map(({ src, name, focus }, i) => (
            <div key={name} ref={(el) => { planes.current[i + 1] = el; }} className={styles.animal}
              data-selected={chapter === i + 1} style={{ '--focus': focus } as CSSProperties}>
              {photoCount >= i + 1 && <img src={src} alt="" decoding="async" onLoad={(event) => { event.currentTarget.dataset.ready = 'true'; }} />}
            </div>
          ))}
          <img ref={trunk} className={styles.trunk} src="/forest/near-sal-tree.webp" alt="" decoding="async" loading="lazy" />
        </div>
        <ForestDepth />
        <div className={styles.dusk} aria-hidden="true" />
        {children}
        <div className={styles.sighting} aria-hidden="true">
          {current.species && <div key={current.name}><i>{current.species}</i><strong>{current.name}</strong></div>}
        </div>
        <div className={entry.fieldRail + ' ' + styles.rail}>
          {chapter === chapters.length - 1 ? (
            <a href="#safari-title" className={entry.scrollLink}>Explore safaris <ChevronDown size={16} aria-hidden="true" /></a>
          ) : (
            <button type="button" className={entry.scrollLink} onClick={() => visit(chapter + 1)}>
              {chapter === 0 ? 'Follow the trail' : 'Next sighting'} <ChevronDown size={16} aria-hidden="true" />
            </button>
          )}
          <div className={styles.stops} role="group" aria-label="Forest trail scenes">
            {chapters.map(({ name }, index) => (
              <button type="button" key={name} aria-label={'View ' + name.toLowerCase()} aria-pressed={index === chapter}
                onClick={() => visit(index)}><span aria-hidden="true" /></button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
