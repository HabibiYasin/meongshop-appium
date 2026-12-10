import { Given, Then, When } from '@cucumber/cucumber';

Given('the user is in the Test Lab mock settings', async function () {
  await this.lab.openMockSettings();
});

When('the user sets a {int} ms delay', async function (milliseconds) {
  await this.lab.setDelay(milliseconds);
});

When('the user sets a {int} ms delay and triggers a one-time catalog error', async function (milliseconds) {
  await this.lab.setDelay(milliseconds);
  await this.lab.triggerCatalogError();
});

When('the user refreshes the catalog', async function () {
  await this.lab.refreshCatalog();
});

When('the user retries loading the catalog', async function () {
  await this.lab.retryCatalog();
});

When('the user confirms the data reset', async function () {
  await this.lab.resetData();
});

Then('the catalog shows a retry button', async function () {
  await this.lab.expectRetry();
});

Then('Test Lab shows a delay of {int} ms', async function (milliseconds) {
  await this.lab.expectDelay(milliseconds);
});

Then('Test Lab shows a guest session with no delay or errors', async function () {
  await this.lab.expectDefaults();
});
