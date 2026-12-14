# QA automation evidence · Checkout with a voucher

This historical run covered a new address, expired voucher rejection, total
calculation, and creation of a bank transfer order in one scenario. It ran on
Android Emulator 17 (API 37) with Appium 3.9.0 and UiAutomator2 8.7.3.
The **Meongshop Appium** APK was built from commit `cb4b220`.
[Current checkout scenarios](../features/checkout.feature) ·
[APK source commit](https://github.com/HabibiYasin/meongshop/commit/cb4b2204917416a95ca81a82370404583c97f23f)

## Results

**One scenario passed.** The Cucumber report records each step's result.
[Cucumber JSON report](../artifacts/qa-checkout/cucumber.json)

| Check | App result |
| --- | --- |
| Select a new address | Checkout shows the new recipient in Jakarta |
| Apply `LAMA` | Checkout shows the expired voucher message (**Voucher sudah kedaluwarsa.**) |
| Select `DEMO20` | Checkout shows the active voucher and an Rp20.000 discount |
| Calculate the total | Rp5.998.000 for two Midnight Navy units + Rp18.000 shipping − Rp20.000 discount = **Rp5.996.000** |
| Place a bank transfer order | The order details show an unpaid status (**Belum bayar**) |

The checkout step calls the page object to find `checkout_final_total` by
Android `resource-id` and compare the total shown in the app with the expected
amount calculated from the catalog fixture.
[Catalog fixture](../fixtures/catalog.mjs) ·
[Checkout step definitions](../steps/checkout.steps.mjs) ·
[Checkout page object](../pages/checkout.mjs)

The test took the screenshot after verifying the total and before selecting
bank transfer.

<img src="../artifacts/qa-checkout/checkout-total.png" alt="Checkout with voucher DEMO20 and a payment total of Rp5.996.000" width="320">

## Rerun the test

When the Appium server is running and the APK is installed, run the command
from the root of `Meshop Testing Appium`. [Setup instructions](../README.md)

```powershell
npm.cmd test -- --tags '(@checkout and @smoke) or @VOC-001 or @VOC-005 or @ORD-001'
```

The new run writes reports to `reports/cucumber.html` and `reports/cucumber.json`.
