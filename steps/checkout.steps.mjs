import { Given, Then, When } from '@cucumber/cucumber';

const orderStatusLabels = new Map([
  ['Unpaid', 'Belum bayar'],
  ['Packing', 'Dikemas'],
  ['Completed', 'Selesai'],
]);

const paymentStatusLabels = new Map([
  ['Payment failed', 'Pembayaran gagal'],
  ['Paid (simulation)', 'Lunas (simulasi)'],
]);

Given('the user opens checkout for {int} units of the demo product', async function (quantity) {
  await this.catalog.openCheckout(quantity);
});

Given('the user has an unpaid bank transfer order', async function () {
  await this.catalog.openCheckout(1);
  await this.checkout.createBankOrder();
  await this.checkout.expectOrderStatus(orderStatusLabels.get('Unpaid'));
});

When('the user adds and selects a new shipping address', async function () {
  await this.checkout.addAndSelectAddress();
});

When('the user applies voucher {string}', async function (code) {
  await this.checkout.applyVoucher(code);
});

When('the user selects voucher {string} from the list', async function (code) {
  await this.checkout.selectVoucher(code);
});

When('the user places an order using bank transfer', async function () {
  await this.checkout.createBankOrder();
});

When('the user simulates a failed payment', async function () {
  await this.checkout.payWithFailure();
});

When('the user pays for the order', async function () {
  await this.checkout.pay();
});

When('the user retries the payment', async function () {
  await this.checkout.pay();
});

When('the user simulates shipping through Test Lab', async function () {
  await this.checkout.simulateDelivery();
});

When('the user completes the order', async function () {
  await this.checkout.completeOrder();
});

When('the user submits a review for the purchased product', async function () {
  await this.checkout.submitReview();
});

When('the user restarts the app and opens the completed orders list', async function () {
  await this.checkout.reopenCompletedOrders();
});

Then("checkout shows the new recipient's name", async function () {
  await this.checkout.expectNewAddress();
});

Then('checkout rejects the voucher as expired', async function () {
  await this.checkout.expectVoucherError('Voucher sudah kedaluwarsa.');
});

Then('checkout shows {string} as the active voucher', async function (code) {
  await this.checkout.expectActiveVoucher(code);
});

Then('the payment total matches the price, shipping cost, and discount', async function () {
  await this.checkout.expectTotal();
});

Then('the order status is {string}', async function (status) {
  await this.checkout.expectOrderStatus(orderStatusLabels.get(status) ?? status);
});

Then('the payment status is {string}', async function (status) {
  await this.checkout.expectPaymentStatus(paymentStatusLabels.get(status) ?? status);
});

Then('the review appears in the order details', async function () {
  await this.checkout.expectSavedReview();
});

Then('the same order still appears with status {string}', async function (status) {
  await this.checkout.expectOrderInHistory(orderStatusLabels.get(status) ?? status);
});
