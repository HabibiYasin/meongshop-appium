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
  const [products, stores, vouchers] = await Promise.all(
    ['products', 'stores', 'vouchers'].map(async (file) =>
      JSON.parse(await readFile(join(config.source, 'assets', 'seed', `${file}.json`), 'utf8'))
    ),
  ).catch((error) => {
    throw new Error(`Could not read Meshop seed data at ${config.source}. Check MESHOP_SOURCE.`, { cause: error });
  });

  const voucher = vouchers.find(({ code, type }) => code === 'DEMO20' && type === 'fixed');
  if (!voucher) throw new Error('Meshop seed data must include the fixed-amount DEMO20 voucher.');

  for (const product of products) {
    if ((product.images?.length ?? 0) < 2) continue;
    const variant = product.variants?.find(({ price, stock }) =>
      stock >= 2 && price * 2 >= voucher.minimum
    );
    if (!variant) continue;

    const store = stores.find(({ id }) => id === product.storeId) ?? product.store;
    if (!store?.city) continue;

    const subtotal = variant.price * 2;
    const delivery = store.city === checkoutAddress.city ? 10_000 : 18_000;
    const discount = Math.min(voucher.value, voucher.maximum ?? voucher.value, subtotal);

    return {
      product,
      variant,
      lineId: `${product.id}_${variant.id}`,
      checkoutTotal: `Rp${new Intl.NumberFormat('id-ID').format(subtotal + delivery - discount)}`,
    };
  }
  throw new Error('Meshop seed data needs a product with at least two photos and a variant with two units in stock that meet the DEMO20 minimum.');
}
