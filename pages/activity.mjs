import assert from 'node:assert/strict';

const groups = new Map([
  ['Belum bayar', 'unpaid'],
  ['Dikemas', 'packing'],
  ['Dikirim', 'shipping'],
  ['Selesai', 'completed'],
]);

export class ActivityPage {
  constructor(android) {
    this.android = android;
  }

  async open() {
    for (let depth = 0; depth < 3 && !(await this.android.find('id', 'nav_home')); depth++) {
      await this.android.back();
    }
    if (!(await this.android.find('id', 'nav_home'))) {
      await this.android.element('catalog_search_input');
      await this.android.hideKeyboard();
    }
    await this.android.click('nav_home');
    await this.android.click('nav_activity');
  }

  groupButton(label) {
    const group = groups.get(label);
    assert.ok(group, `Unknown activity order group: ${label}`);
    return `activity_orders_${group}_button`;
  }

  async count(label) {
    const id = this.groupButton(label);
    const prefix = `${label} (`;
    const text = await this.android.readText('xpath',
      `//*[@resource-id='${id}']/descendant-or-self::*[starts-with(@text,'${prefix}') or starts-with(@content-desc,'${prefix}')]`,
    );
    const count = / \((\d+)\)$/.exec(text);
    assert.ok(count, `Order count is missing from "${text}".`);
    return Number(count[1]);
  }

  async openOrder(label, orderId) {
    assert.ok(orderId, 'No order is available to open.');
    await this.android.click(this.groupButton(label));
    await this.android.click(`order_${orderId}_card`, { scroll: 'down' });
    await this.android.element(`order_${orderId}_fulfillment_status`);
  }
}
