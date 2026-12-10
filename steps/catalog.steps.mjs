import { Given, Then, When } from '@cucumber/cucumber';

Given('the user opens the demo product', async function () {
  await this.catalog.openProduct();
});

When('the user searches for the demo product by name', async function () {
  await this.catalog.searchForProduct();
});

When('the user searches for {string}', async function (query) {
  await this.catalog.search(query);
});

When('the user clears the search query', async function () {
  await this.catalog.clearSearch();
});

When('the user opens the next photo', async function () {
  await this.catalog.nextPhoto();
});

When('the user opens the previous photo', async function () {
  await this.catalog.previousPhoto();
});

When('the user tries to add the product without selecting a variant', async function () {
  await this.catalog.openPurchase();
  await this.catalog.confirmPurchase();
});

When('the user selects an available variant and adds {int} units', async function (quantity) {
  await this.catalog.addAvailableUnits(quantity);
});

When('the user opens the cart from the product details', async function () {
  await this.catalog.openCart();
});

Then('the search results contain only the demo product', async function () {
  await this.catalog.expectMatchingProduct();
});

Then('the demo product appears in the search results', async function () {
  await this.catalog.expectProduct();
});

Then('the catalog shows the no matches message', async function () {
  await this.android.expectText('Belum ada yang cocok', { exact: true });
});

Then('the gallery shows photo {int}', async function (photo) {
  await this.catalog.expectPhoto(photo);
});

Then('the app prompts the user to select a variant', async function () {
  await this.catalog.expectVariantError('Pilih varian produk terlebih dahulu.');
});

Then('the cart contains {int} units of the selected variant', async function (quantity) {
  await this.catalog.expectCartQuantity(quantity);
});
