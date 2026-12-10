const demoAccounts = {
  normal: { button: 'login_demo-user_button', name: 'Pengguna Normal' },
  vip: { button: 'login_demo-vip_button', name: 'Pengguna VIP' },
  blocked: { button: 'login_demo-blocked_button' },
};

export class AccountPage {
  constructor(android) {
    this.android = android;
  }

  async openLogin() {
    await this.android.click('nav_account');
    await this.android.click('account_login_button');
  }

  async loginDemo(account) {
    const button = demoAccounts[account]?.button;
    if (!button) throw new Error(`Unknown demo account: ${account}`);

    await this.android.click(button, { scroll: 'down' });
    await this.android.click('login_submit_button', { scroll: 'up' });
  }

  async loginWithPassword(email, password) {
    await this.android.type('login_email_input', email);
    await this.android.type('login_password_input', password);
    await this.android.hideKeyboard();
    await this.android.click('login_submit_button');
  }

  async expectSignedIn() {
    await this.android.element('account_orders_button');
  }

  async expectDemoAccountName(account) {
    const name = demoAccounts[account]?.name;
    if (!name) throw new Error(`No display name configured for demo account: ${account}`);
    await this.expectSignedIn();
    await this.android.expectText(name);
  }

  expectBalance(balance) {
    return this.android.expectText(`Saldo ${balance}`, { within: 'account_balance_amount', exact: true });
  }

  expectLoginError(message) {
    return this.android.expectText(message, { within: 'login_error', exact: true });
  }

  async expectGuest() {
    await this.android.click('nav_account');
    await this.android.element('account_login_button');
  }
}
