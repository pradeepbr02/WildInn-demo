import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
export const metadata: Metadata = { title: 'Photo credits' };
type Credit = {
  path: string;
  title: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  changes: string;
};
export default async function Page() {
  let credits: Credit[] = [];
  let failed = false;
  try {
    const response = await fetch(
      `${process.env.BACKEND_URL ?? 'http://127.0.0.1:4000'}/api/v1/media/credits`,
      { cache: 'no-store', signal: AbortSignal.timeout(10000) },
    );
    if (!response.ok) throw new Error('Unavailable');
    credits = (await response.json()).data;
  } catch {
    failed = true;
  }
  return (
    <section className="container section photo-credits">
      <div className="eyebrow">THE PEOPLE BEHIND THE PICTURES</div>
      <h1>Inspired by the wild.</h1>
      <p>
        Apparel images and the tiger logo were supplied as design references. Accessory
        illustrations are original product concepts. The forest photographs in the archive below
        have individual source and license links. Images are
        resized and converted to WebP for delivery. Earlier assets may also appear in this archive.
      </p>
      <p>
        The earlier wilderness video used forest footage by Amir Mghari and cave entry footage by
        Missaelrreyes, edited into a silent loop.{' '}
        <a href="https://www.pexels.com/video/walking-in-the-middle-of-the-forest-3744556/">
          Forest footage
        </a>{' '}
        (<a href="https://www.pexels.com/license/">Pexels License</a>) ·{' '}
        <a href="https://pixabay.com/videos/cave-entering-cave-nature-cavern-242699/">
          Cave footage
        </a>{' '}
        (<a href="https://pixabay.com/service/license-summary/">Pixabay Content License</a>).
      </p>
      <p>
        The white tiger photo in the Explore the Wild tile was supplied as a design asset.
      </p>
      <p>
        The planting photo on the Our Purpose page is by Helena Lopes.{' '}
        <a href="https://www.pexels.com/photo/person-with-gloves-planting-plant-in-soil-27176069/">
          Original photo
        </a>{' '}
        (<a href="https://www.pexels.com/license/">Pexels License</a>).
      </p>
      <p>
        The Wildinn Store hut, its forest backdrop, and the Try The Look safari backdrop
        were created with ImageGen. The shirts inside the hut and the Try The Look model
        previews use the reference shirt photos.
      </p>
      <p>
        The Field Essentials clearing and branch were created with ImageGen. The hanging shirt
        previews were made from the supplied product photos.
      </p>
      {failed ? (
        <p role="alert">Photo credits are temporarily unavailable. Please refresh to try again.</p>
      ) : (
        <div className="photo-credit-grid">
          {credits.map((c) => (
            <article className="photo-credit" key={c.path}>
              <Image src={c.path} alt={c.title} width={160} height={120} />
              <div>
                <h2>{c.title}</h2>
                <p>Photo by {c.author}</p>
                <a href={c.sourceUrl} target="_blank" rel="noreferrer">
                  Original source
                </a>
                <span> · </span>
                <a href={c.licenseUrl} target="_blank" rel="noreferrer">
                  {c.license}
                </a>
                <p>{c.changes}</p>
                <a href={c.path}>View our resized photo</a>
              </div>
            </article>
          ))}
        </div>
      )}
      <Link className="button secondary" href="/shop">
        Back to the collection
      </Link>
    </section>
  );
}
