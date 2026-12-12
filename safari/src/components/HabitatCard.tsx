import { LoadingImage } from '@wild/loading-image';
import { ArrowUpRight } from 'lucide-react';
import { useRef, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { DESTINATIONS } from '../data/destinationsData';

type Destination = (typeof DESTINATIONS)[number];

export default function HabitatCard({ destination, price }: { destination: Destination; price?: string }) {
  const anchor = useRef<HTMLAnchorElement>(null);

  function tilt(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === 'touch' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`);
    card.style.setProperty('--image-pan', `${(-x * 16).toFixed(1)}px`);
  }

  function reset() {
    const style = anchor.current?.style;
    for (const key of ['--tilt-x', '--tilt-y', '--image-pan']) style?.removeProperty(key);
  }

  const count = destination.packages.length;
  return (
    <Link ref={anchor} className="habitat-card" to={`/experiences/${destination.id}`}
      onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
      <div className="habitat-plane">
        <div className="habitat-frame">
          <LoadingImage src={destination.heroImage} alt="" loading="lazy" className={destination.imagePosition} />
        </div>
        <span className="habitat-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
        <div className="habitat-caption">
          <span className="habitat-kicker">{count} {count === 1 ? 'experience' : 'experiences'}{price && ` · From ₹${price}`}</span>
          <h3>{destination.name}</h3>
          <p>{destination.description}</p>
        </div>
      </div>
    </Link>
  );
}
