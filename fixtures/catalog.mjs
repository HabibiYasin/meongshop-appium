import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { config } from '../support/config.mjs';

export const checkoutAddress = {
  recipient: 'Test Recipient',
  phone: '081234567890',
  city: 'Jakarta',
  postalCode: '12345',
  detail: '12 Test Street',
};

export async function loadCatalogFixture() {
  const [products, stores] = await Promise.all(
    ['products', 'stores'].map(async (file) =>
      JSON.parse(await readFile(join(config.source, 'assets', 'seed', `${file}.json`), 'utf8'))
    ),
  ).catch((error) => {
    throw new Error(`Could not read Meshop seed data at ${config.source}. Check MESHOP_SOURCE.`, { cause: error });
  });

  for (const product of products) {
    if ((product.images?.length ?? 0) < 2) continue;
    const variant = product.variants?.find(({ stock }) => stock >= 2);
    if (!variant) continue;

    const store = stores.find(({ id }) => id === product.storeId) ?? product.store;
    if (!store?.city) continue;

    const subtotal = variant.price * 2;
    const delivery = store.city === checkoutAddress.city ? 10_000 : 18_000;
    return {
      product,
      variant,
      lineId: `${product.id}_${variant.id}`,
      checkoutTotal: `Rp${new Intl.NumberFormat('id-ID').format(subtotal + delivery)}`,
    };
  }
  throw new Error('Meshop seed data needs a product with at least two photos and a variant with two units in stock.');
}
