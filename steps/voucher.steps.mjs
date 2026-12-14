import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Given, Then, When } from '@cucumber/cucumber';
import { CatalogPage } from '../pages/catalog.mjs';

const product = JSON.parse(readFileSync(new URL('../fixtures/voucher-product.json', import.meta.url), 'utf8'));

Given('checkout contains one voucher test item priced at {int} rupiah', async function (price) {
  const variant = product.variants.find((option) => option.price === price);
  assert.ok(variant, `No voucher test variant is priced at Rp${price}.`);
  const catalog = new CatalogPage(this.android, { product, variant });
  await catalog.openCheckout(1);
});

When('the user removes the active voucher', async function () {
  await this.checkout.removeVoucher();
});

Then('checkout shows the voucher error {string}', async function (error) {
  await this.checkout.expectVoucherError(error);
});

Then('checkout has no active voucher', async function () {
  await this.checkout.expectNoActiveVoucher();
});

Then('checkout shows subtotal {int} rupiah, discount {int} rupiah, and the recalculated total', async function (subtotal, discount) {
  await this.checkout.expectVoucherBreakdown(subtotal, discount);
});
