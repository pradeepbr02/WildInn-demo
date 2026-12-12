import 'dotenv/config';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { readConfig } from '../config.js';
import { connectDatabase } from '../db.js';
import { mediaConfig } from '../modules/media/config.js';
import { MediaAsset } from '../modules/media/models.js';
import { forestSources } from './forest-sources.js';

const directory = new URL('../../.cache/forest-review/', import.meta.url);
const hash = (body: Buffer | Uint8Array) => createHash('sha256').update(body).digest('hex');
let stage = 'download';
try {
  await mkdir(directory, { recursive: true });
  const prepared = [];
  for (const source of forestSources) {
    stage = `prepare ${source.id}`;
    let bytes: Buffer;
    const cached = new URL(`${source.id}.webp`, directory);
    try {
      bytes = await readFile(cached);
    } catch {
      let response = await fetch(source.downloadUrl, {
        headers: { 'User-Agent': 'WildInnMediaImport/1.0 (public-domain forest image import)' },
        signal: AbortSignal.timeout(45000),
      });
      for (let attempt = 0; response.status === 429 && attempt < 3; attempt++) {
        const seconds = Math.min(
          20,
          Math.max(5, Number(response.headers.get('retry-after')) || 10),
        );
        await response.body?.cancel();
        console.log(`Source ${source.id} is rate limited; respecting a ${seconds}s retry delay.`);
        await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
        response = await fetch(source.downloadUrl, {
          headers: { 'User-Agent': 'WildInnMediaImport/1.0 (public-domain forest image import)' },
          signal: AbortSignal.timeout(45000),
        });
      }
      if (!response.ok) {
        console.error(`Source ${source.id} returned HTTP ${response.status}.`);
        throw new Error('Download failed');
      }
      const original = Buffer.from(await response.arrayBuffer());
      if (original.length > 30 * 1024 * 1024) throw new Error('Source too large');
      bytes = await sharp(original, { limitInputPixels: 50_000_000 })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer();
      await writeFile(cached, bytes);
    }
    const metadata = await sharp(bytes).metadata();
    if (!metadata.width || !metadata.height || metadata.width < 800)
      throw new Error('Source resolution too low');
    prepared.push({ source, bytes, sha256: hash(bytes) });
    console.log(
      `Prepared ${source.id}: ${metadata.width}×${metadata.height}, ${bytes.length} bytes.`,
    );
  }
  // A contact sheet is review-only; the application reads images exclusively from S3.
  const thumbnails = await Promise.all(
    prepared.map((p) => sharp(p.bytes).resize(480, 300, { fit: 'cover' }).toBuffer()),
  );
  await sharp({ create: { width: 1440, height: 600, channels: 3, background: '#eee9dd' } })
    .composite(
      thumbnails
        .slice(0, 6)
        .map((input, i) => ({ input, left: (i % 3) * 480, top: Math.floor(i / 3) * 300 })),
    )
    .jpeg({ quality: 85 })
    .toFile(fileURLToPath(new URL('contact.jpg', directory)));
  if (!process.argv.includes('--publish')) {
    console.log('Review ready in backend/.cache/forest-review. Use --publish after visual review.');
  } else {
    stage = 'connect';
    const config = readConfig();
    const storage = mediaConfig();
    if (new URL(config.MONGODB_URI).pathname !== '/wild_inn' || storage.prefix !== 'wild-inn/')
      throw new Error('Wildlife storage boundary required');
    await connectDatabase(config.MONGODB_URI);
    await MediaAsset.init();
    const s3 = new S3Client({ region: storage.AWS_REGION });
    const records: Array<{
      name: string;
      key: string;
      sha256: string;
      contentType: string;
      byteLength: number;
      attribution: {
        title: string;
        author: string;
        license: string;
        licenseUrl: string;
        sourceUrl: string;
        changes: string;
      };
    }> = [];
    const manifest: Record<string, { src: string; alt: string; position: string }> = {};
    try {
      for (const { source, bytes, sha256 } of prepared) {
        stage = `upload and verify ${source.id}`;
        const name = `product-${sha256.slice(0, 24)}`;
        const key = `${storage.prefix}storefront/${name}.webp`;
        await s3.send(
          new PutObjectCommand({
            Bucket: storage.S3_BUCKET,
            Key: key,
            Body: bytes,
            ContentType: 'image/webp',
            CacheControl: 'public, max-age=31536000, immutable',
            Metadata: { sha256 },
          }),
        );
        const object = await s3.send(new GetObjectCommand({ Bucket: storage.S3_BUCKET, Key: key }));
        if (hash(await object.Body!.transformToByteArray()) !== sha256)
          throw new Error('Checksum mismatch');
        const { downloadUrl, id, alt, position, ...attribution } = source;
        records.push({
          name,
          key,
          sha256,
          contentType: 'image/webp',
          byteLength: bytes.length,
          attribution: {
            ...attribution,
            changes:
              'Resized and converted to WebP; displayed with responsive crops. License checked 26 November 2026.',
          },
        });
        manifest[id] = { src: `/media/${name}`, alt, position };
      }
      stage = 'register verified assets';
      await mongoose.connection.transaction(async (session) => {
        for (const record of records)
          await MediaAsset.updateOne(
            { name: record.name },
            { $set: record },
            { upsert: true, runValidators: true, session },
          );
      });
      await writeFile(
        new URL('../../../frontend/src/lib/forest-media.json', import.meta.url),
        JSON.stringify(manifest, null, 2) + '\n',
      );
      console.log(
        `Published ${records.length} distinct, checksum-verified public-domain/CC0 forest images. Catalog and inventory unchanged.`,
      );
    } finally {
      s3.destroy();
    }
  }
} catch (error) {
  console.error(
    `Forest import failed during ${stage}: ${error instanceof Error ? error.name : 'Unknown error'}.`,
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
