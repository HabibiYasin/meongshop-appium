import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

Given('the bank transfer order has been paid', async function () {
  await this.checkout.pay();
  await this.checkout.expectOrderStatus('Dikemas');
});

Given('the order has been shipped through Test Lab', async function () {
  await this.checkout.simulateDelivery();
});

Given('the user records the order counters in Activity', async function () {
  await this.activity.open();
  const labels = ['Belum bayar', 'Dikemas', 'Dikirim', 'Selesai'];
  this.orderCounts = new Map();
  for (const label of labels) {
    this.orderCounts.set(label, await this.activity.count(label));
  }
});

When('the user opens that order from the {string} group in Activity', async function (group) {
  await this.activity.openOrder(group, this.checkout.orderId);
});

Then('that order appears in the {string} group in Activity', async function (group) {
  await this.android.click(this.activity.groupButton(group));
  await this.android.element(`order_${this.checkout.orderId}_card`, { scroll: 'down' });
});

When('the user opens Activity from Home', async function () {
  await this.activity.open();
});

When('the user marks the shipment as received through Test Lab', async function () {
  await this.checkout.simulateDelivery('Sampai');
});

Then('the {string} counter changes by {int}', async function (group, change) {
  assert.ok(this.orderCounts?.has(group), `No baseline counter for "${group}".`);
  const baseline = this.orderCounts.get(group);
  assert.equal(await this.activity.count(group), baseline + change,
    `Expected the "${group}" counter to change by ${change} from ${baseline}.`);
});
