import { useEffect, useRef } from 'react';
import { safariPath } from '../lib/paths';

export default function SafariFilm({ name, poster, className, active = true }: {
  name: string; poster: string; className: string; active?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || !active) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => {
      if (motion.matches || !visible || document.hidden) video.pause();
      else video.play().catch(() => {}); // The poster remains visible if autoplay is blocked.
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [active]);
  return <video ref={ref} loop muted playsInline preload="none" poster={poster} className={className} aria-hidden="true">
    <source src={safariPath(`/video/${name}.webm`)} type="video/webm" />
    <source src={safariPath(`/video/${name}.mp4`)} type="video/mp4" />
  </video>;
}
