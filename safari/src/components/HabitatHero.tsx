import { ForestDepth } from '@wild/forest-depth';
import { LoadingImage } from '@wild/loading-image';
import { ArrowUpRight, Compass } from 'lucide-react';
import { useState } from 'react';
import SafariFilm from './SafariFilm';
import { Link } from 'react-router-dom';
import { DESTINATIONS } from '../data/destinationsData';
import { safariPath } from '../lib/paths';

const habitats = DESTINATIONS.slice(0, 3);
const poster = safariPath('/img/pexels-best-safari-insights-2159031159-35751549.webp');

export default function HabitatHero() {
  const [selected, select] = useState('');
  const current = habitats.find((habitat) => habitat.id === selected);
  return (
    <section id="hero-section" className="habitat-hero" aria-labelledby="safari-hero-title">
      <SafariFilm name="hero-safari" active={!selected} poster={poster} className="habitat-film" />
      {current && <div key={current.id} className="habitat-portrait"><LoadingImage src={current.heroImage}
        alt="" className={current.imagePosition} /></div>}
      <div className="habitat-shade" />
      <ForestDepth />
      <div className="habitat-hero-inner">
        <div className="habitat-heading" aria-live="polite" aria-atomic="true">
          <span className="safari-label"><Compass size={17} aria-hidden="true" /> South India · Guided safaris</span>
          <h1 id="safari-hero-title">{current ? current.name : <>Into tiger<br />country.</>}</h1>
          <p>{current?.description ?? 'Explore the forests, riverbanks and foothills of South India with local naturalists.'}</p>
        </div>
        <div className="habitat-actions">
          <Link id="hero-secondary-cta" className="safari-cta" to={current ? `/experiences/${current.id}` : '/experiences'}>
            {current ? 'Explore this safari' : 'Explore safaris'} <ArrowUpRight size={17} />
          </Link>
          <a id="hero-primary-cta" className="habitat-chat" href="https://wa.me/918525911685" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        </div>
        <div role="group" aria-label="Preview a safari habitat" className="habitat-switcher">
          {[{ id: '', name: 'On safari' }, ...habitats].map(({ id, name }) =>
            <button key={id} type="button" aria-pressed={selected === id} onClick={() => select(id)}>
              {id === 'masinagudi' ? 'Mudumalai' : name}
            </button>)}
        </div>
      </div>
    </section>
  );
}
