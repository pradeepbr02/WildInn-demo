import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import mongoose from 'mongoose';
import { readConfig } from '../config.js';
import { connectDatabase } from '../db.js';
import { mediaConfig } from '../modules/media/config.js';
import { MediaAsset } from '../modules/media/models.js';
import { Category, Product, Variant } from '../modules/catalog/models.js';
import { Inventory } from '../modules/inventory/models.js';
import { wildlifeCollection } from '../modules/catalog/wildlife.js';

const references = [
  'codex-clipboard-18eacb93-bf67-4335-9331-a63ad8b77c22.jpg',
  'codex-clipboard-2a562c60-d0c6-417a-9edd-df07405860f7.jpg',
  'codex-clipboard-d3ac4c26-ca17-424c-b75c-3955710c896d.jpg',
  'codex-clipboard-f8098ad0-4396-492b-9b78-4138aa80e66d.jpg',
  'codex-clipboard-6bd3777c-ad91-421e-ae8c-fc2e13cc6831.jpg',
];
// Original vector product concepts, rasterized in memory before private S3 upload.
function concept(kind: number) {
  const artwork =
    kind === 5
      ? '<rect x="220" y="260" width="360" height="390" rx="150" fill="#cbb891" stroke="#8c7852" stroke-width="12"/><circle cx="400" cy="424" r="108" fill="#214431"/><path d="M340 470l60-117 60 117zm24-90 36-64 36 64" fill="#d3c4a2"/><text x="400" y="592" fill="#214431" font-size="24">TIGER COUNTRY</text>'
      : kind === 6
        ? '<circle cx="400" cy="235" r="90" fill="none" stroke="#a6936e" stroke-width="24"/><rect x="375" y="315" width="50" height="90" rx="15" fill="#a6936e"/><rect x="285" y="387" width="230" height="280" rx="90" fill="#234632"/><path d="M338 555l62-125 62 125zm10-53 52-88 52 88" fill="#dac9a4"/><text x="400" y="617" fill="#dac9a4" font-size="21">WILD INN</text>'
        : kind === 7
          ? '<path d="M205 515c-5-235 75-285 205-285s205 110 190 285z" fill="#284932"/><path d="M217 486c155-36 270-18 390 38l108 82c-139 69-379 72-550-5z" fill="#1b3525"/><path d="M408 236v248M240 405q165-45 351 15" fill="none" stroke="#52664a" stroke-width="3"/><path d="M360 423l44-90 44 90" fill="#cbb78b"/><text x="403" y="459" fill="#d9c9a5" font-size="18">WILD INN</text>'
          : '<rect x="331" y="135" width="138" height="85" rx="20" fill="#172d23"/><rect x="306" y="210" width="188" height="490" rx="58" fill="#2c4d38"/><path d="M355 444l45-90 45 90zm-13 34 58-114 58 114" fill="#cfbd97"/><text x="400" y="544" fill="#d9c9a5" font-size="24">WILD INN</text><text x="400" y="575" fill="#d9c9a5" font-size="10">LEAVE A GREENER FOOTPRINT</text>';
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#efeee7"/><ellipse cx="410" cy="760" rx="200" ry="23" fill="#dadbd0"/><g text-anchor="middle" font-family="Georgia">${artwork}</g></svg>`,
  );
}

try {
  const config = readConfig();
  // Never point this importer at the original pantry database.
  if (new URL(config.MONGODB_URI).pathname !== '/wild_inn')
    throw new Error('Wildlife database required.');
  await connectDatabase(config.MONGODB_URI);
  for (const m of [Category, Product, Variant, Inventory, MediaAsset]) await m.init();
  const storage = mediaConfig();
  if (storage.prefix !== 'wild-inn/') throw new Error('Isolated wildlife prefix required.');
  const s3 = new S3Client({ region: storage.AWS_REGION });
  const paths: string[] = [];
  async function upload(
    input: Buffer,
    alias?: 'brand' | 'hero',
    title = 'User-provided WILD INN reference',
  ) {
    const bytes = await sharp(input)
      .rotate()
      .resize({ width: 1920, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer();
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const name = alias ?? `product-${sha256.slice(0, 24)}`;
    const key = `${storage.prefix}storefront/${name}-${sha256.slice(0, 12)}.webp`;
    await s3.send(
      new PutObjectCommand({
        Bucket: storage.S3_BUCKET,
        Key: key,
        Body: bytes,
        ContentType: 'image/webp',
        Metadata: { sha256 },
      }),
    );
    const check = await s3.send(new GetObjectCommand({ Bucket: storage.S3_BUCKET, Key: key }));
    const downloaded = await check.Body!.transformToByteArray();
    if (createHash('sha256').update(downloaded).digest('hex') !== sha256)
      throw new Error('S3 checksum mismatch.');
    await MediaAsset.updateOne(
      { name },
      {
        $set: {
          key,
          sha256,
          contentType: 'image/webp',
          byteLength: bytes.length,
          attribution: {
            title,
            author:
              alias === 'hero'
                ? 'Unsplash contributor'
                : 'WILD INN supplied reference / original concept',
            sourceUrl:
              alias === 'hero'
                ? 'https://images.unsplash.com/photo-1448375240586-882707db888b'
                : '',
            license:
              alias === 'hero'
                ? 'Unsplash License'
                : 'User-supplied reference or original product concept',
            changes: 'Resized and converted to WebP',
          },
        },
      },
      { upsert: true, runValidators: true },
    );
    return `/media/${name}`;
  }
  try {
    for (let i = 0; i < references.length; i++) {
      const original = await readFile(`C:/Users/pradbr/AppData/Local/Temp/${references[i]}`);
      const image =
        i === 4
          ? await sharp(original)
              .extract({ left: 215, top: 25, width: 350, height: 350 })
              .toBuffer()
          : original;
      paths.push(await upload(image, i === 4 ? 'brand' : undefined));
    }
    for (let i = 5; i <= 8; i++)
      paths.push(
        await upload(
          concept(i),
          undefined,
          'Original souvenir design concept — not a production photograph',
        ),
      );
    const response = await fetch(
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1920&q=85',
      { signal: AbortSignal.timeout(30000) },
    );
    if (!response.ok) throw new Error('Forest photo download failed.');
    await upload(
      Buffer.from(await response.arrayBuffer()),
      'hero',
      'Sunlight in a forest — Unsplash',
    );
    await mongoose.connection.transaction(async (session) => {
      for (const [index, c] of wildlifeCollection.entries()) {
        const category = await Category.findOneAndUpdate(
          { slug: c.slug },
          {
            $setOnInsert: { name: c.name, displayOrder: index, image: paths[c.products[0]!.photo] },
          },
          { upsert: true, returnDocument: 'after', session },
        );
        for (const p of c.products) {
          const gallery = [paths[p.photo]!];
          if (p.slug === 'each-one-counts-polo') gallery.push(paths[1]!);
          const product = await Product.findOneAndUpdate(
            { slug: p.slug },
            {
              $setOnInsert: {
                name: p.name,
                categoryId: category!._id,
                description: `${p.name}: wildlife-inspired design for your everyday adventures. A seed pack is included with each fulfilled order. Preview pricing and material specifications will be confirmed before launch.`,
                images: gallery,
                imageNote: p.photo >= 5 ? 'Design concept' : '',
                ingredients: p.apparel
                  ? ['Material composition to be confirmed']
                  : ['Specifications to be confirmed'],
                allergens: p.apparel
                  ? ['Follow garment care label; wash with similar colours']
                  : ['Follow the care instructions included with the product'],
              },
            },
            { upsert: true, returnDocument: 'after', session },
          );
          for (const code of p.apparel ? [2, 3, 4, 5, 6] : [p.slug.includes('bottle') ? 750 : 1]) {
            const sku = `${p.slug.toUpperCase()}-${code}`;
            await Variant.updateOne(
              { sku },
              {
                $setOnInsert: {
                  productId: product!._id,
                  weightGrams: code,
                  label: (
                    {
                      1: 'One size',
                      2: 'S',
                      3: 'M',
                      4: 'L',
                      5: 'XL',
                      6: 'XXL',
                      750: '750 ml',
                    } as Record<number, string>
                  )[code],
                  pricePaise: p.price * 100,
                  currency: 'INR',
                },
              },
              { upsert: true, session },
            );
            await Variant.updateOne(
              { sku, label: { $in: ['', null] } },
              {
                $set: {
                  label: (
                    {
                      1: 'One size',
                      2: 'S',
                      3: 'M',
                      4: 'L',
                      5: 'XL',
                      6: 'XXL',
                      750: '750 ml',
                    } as Record<number, string>
                  )[code],
                },
              },
              { session },
            );
            await Inventory.updateOne(
              { sku },
              { $setOnInsert: { onHand: 30, reserved: 0 } },
              { upsert: true, session },
            );
          }
        }
      }
    });
    console.log(
      'WILD INN ready: 7 categories, 8 products, 24 SKUs; 10 verified S3 images. Existing catalog edits and balances preserved.',
    );
  } finally {
    s3.destroy();
  }
} catch (error) {
  // SDK and Mongo errors can contain connection or signing details. Do not log them.
  console.error('Wildlife import failed:', error instanceof Error ? error.name : 'Unknown error');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
