import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { connectDatabase } from '../../src/db.js';
import { Category, Product, Variant } from '../../src/modules/catalog/models.js';
import { wildlifeCollection } from '../../src/modules/catalog/wildlife.js';
import { Inventory } from '../../src/modules/inventory/models.js';

const origin = new URL(process.env.APP_ORIGIN ?? 'http://127.0.0.1:3100').origin;
const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
let server: ReturnType<ReturnType<typeof createApp>['listen']> | undefined;

async function close() {
  server?.close();
  await mongoose.disconnect();
  await mongo.stop();
}

try {
  await connectDatabase(mongo.getUri('wildinn_public_preview'));
  const photo = (slug: string) => `/review-products/${slug === 'forest-guardian-polo' ? 'each-one-counts-polo' : slug}.webp`;
  for (const [displayOrder, group] of wildlifeCollection.entries()) {
    const category = await Category.create({ ...group, displayOrder, image: photo(group.products[0].slug) });
    for (const item of group.products) {
      const product = await Product.create({
        name: item.name,
        slug: item.slug,
        categoryId: category.id,
        description: `${item.name}, from the Wild Inn wildlife collection.`,
        images: [photo(item.slug)],
        imageNote: item.apparel ? '' : 'Design concept',
      });
      const sizes = item.apparel ? ['S', 'M', 'L', 'XL', 'XXL'] : [item.slug.endsWith('bottle') ? '750 ml' : 'One size'];
      for (const [index, label] of sizes.entries()) {
        const sku = `${item.slug}-${index + 1}`;
        await Variant.create({ productId: product.id, sku, weightGrams: index + 1, label, pricePaise: item.price * 100 });
        await Inventory.create({ sku, onHand: 20, reserved: 0 });
      }
    }
  }
  server = createApp({ corsOrigin: origin, checkoutEnabled: false }).listen(4100, '127.0.0.1', () => {
    console.log('Isolated Wild Inn preview API listening on 127.0.0.1:4100');
  });
  process.once('SIGINT', () => void close());
  process.once('SIGTERM', () => void close());
} catch (error) {
  await close();
  throw error;
}
