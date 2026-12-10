import { Given, Then, When } from '@cucumber/cucumber';

Given('the user is on the sign-in screen', async function () {
  await this.account.openLogin();
});

Given('the user is signed in with the {string} demo account', async function (account) {
  await this.account.openLogin();
  await this.account.loginDemo(account);
  await this.account.expectSignedIn();
});

When('the user signs in with the {string} demo account', async function (account) {
  await this.account.loginDemo(account);
});

When('the user attempts to sign in as {string} with password {string}', async function (email, password) {
  await this.account.loginWithPassword(email, password);
});

Then('the Account page shows the {string} demo account name', async function (account) {
  await this.account.expectDemoAccountName(account);
});

Then('the starting balance is {string}', async function (balance) {
  await this.account.expectBalance(balance);
});

Then('sign-in fails with a blocked account message', async function () {
  await this.account.expectLoginError('Akun ini diblokir.');
});

Then('sign-in fails with an invalid credentials message', async function () {
  await this.account.expectLoginError('Email atau password salah.');
});

Then('the Account page offers a sign-in button', async function () {
  await this.account.expectGuest();
});
