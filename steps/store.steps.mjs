import { Given, Then, When } from '@cucumber/cucumber';

Given('the user opens the 7 Kilo storefront from the striped shirt', async function () {
  await this.catalog.search('Striped Kaos');
  await this.android.click('product_stk_card', { scroll: 'down' });
  await this.android.element('product_stk_store_button', { scroll: 'down' });
  await this.android.scroll('down');
  await this.android.click('product_stk_store_button');
  await this.android.element('store_search_input');
  await this.android.expectText('7 Kilo');
});

When('the user searches the storefront for {string}', async function (query) {
  await this.android.type('store_search_input', query);
  await this.android.hideKeyboard();
});

When('the user clears the storefront search', async function () {
  await this.android.click('store_clear_search_button', { scroll: 'up' });
});

Then('the storefront shows {int} product(s)', async function (count) {
  await this.android.expectText(`${count} produk`, { within: 'store_result_count', exact: true });
});

Then('the storefront has no matching products', async function () {
  await this.android.expectText('0 produk', { within: 'store_result_count', exact: true });
  await this.android.expectText('Produk tidak ditemukan', { exact: true });
});

When('the user opens the striped shirt from the storefront grid', async function () {
  await this.android.click('store_product_stk_button', { scroll: 'down' });
});

Then('the striped shirt detail page is displayed', async function () {
  await this.android.element('product_stk_price', { scroll: 'down' });
  await this.android.expectText('Detail produk', { exact: true });
});
