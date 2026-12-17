# Appium Meongshop

This Android end-to-end suite uses Appium, UiAutomator2, and Cucumber.js. It resets the test package `id.meshop.meshop.appium` before each scenario. Run one test process per emulator.

[Watch the Appium test automation demo on YouTube](https://www.youtube.com/watch?v=IS7TnWLZ7B8)

This workspace reads seed data and builds the APK from the Meongshop project. If you need a copy of the app source, run this command from the parent directory of the Appium workspace. [Meongshop repository](https://github.com/HabibiYasin/meongshop)

```powershell
git clone https://github.com/HabibiYasin/meongshop.git Meshop
```

By default, the `Meshop` source directory sits alongside the Appium workspace. If it lives elsewhere, set `$env:MESHOP_SOURCE` to the app source root in the terminal you use to build the APK and run tests.

| Feature | Coverage |
| --- | --- |
| [Sign-in](features/login.feature) | Normal and VIP accounts, starting balances, blocked accounts, and invalid passwords |
| [Catalog](features/catalog.feature) | Product search, clearing a search with no matches, the photo gallery, required variants, and cart quantity |
| [Storefront](features/store.feature) | Store-only search, clearing results, and opening a product card |
| [Checkout](features/checkout.feature) | Addresses, totals, payment retries, reviews, and order history after restarting |
| [Vouchers](features/voucher.feature) | Minimum subtotal, discount cap, VIP eligibility, expiration, unknown codes, and voucher removal |
| [Order status](features/order-status.feature) | Activity counters for unpaid, packing, shipped, and completed orders, plus failed payments |
| [Test Lab](features/test-lab.feature) | One-time catalog errors, retry recovery, delay, and data reset |

Step definitions in `steps/` use page objects in `pages/`. The catalog fixture reads Meshop seed data to select a product and calculate the checkout total. The APK build adds [a voucher test product](fixtures/voucher-product.json) to the temporary catalog so the suite can check both sides of the DEMO20 minimum.

## Terminal 1 · Start the Appium server

Use Node.js 24 LTS, npm 10 or later, Flutter, JDK 17, the Android SDK, and a running emulator. Run these commands from the root of `Meshop Testing Appium`. Adjust the SDK and JDK paths to match your installation. Install the dependencies and driver when setting up the workspace.

```powershell
npm.cmd ci
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot'
$env:APPIUM_HOME = Join-Path (Get-Location) '.appium'
npm.cmd run appium:setup
npm.cmd run appium:doctor
npm.cmd run appium
```

The server listens on `http://127.0.0.1:4725`. Leave this terminal open while the tests run.

## Terminal 2 · Build the test APK and run tests

In the second terminal, start from the root of `Meshop Testing Appium`. Choose the emulator serial from the output of `adb devices -l`. Rebuild the APK when the app source or seed data changes.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot'
$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
& $adb devices -l
$env:ANDROID_SERIAL = 'emulator-5554'

powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\automation\build-test-apk.ps1
if ($LASTEXITCODE -ne 0) { throw 'The test APK build failed.' }
& $adb -s $env:ANDROID_SERIAL install -r '.\artifacts\apk\meshop-appium.apk'
if ($LASTEXITCODE -ne 0) { throw 'The test APK installation failed.' }
```

The script builds the APK from a temporary copy of the Meshop source using package `id.meshop.meshop.appium` and the label **Meongshop Appium**. You can install the test APK alongside the main app. For ARM64 devices, add `-TargetPlatform android-arm64` to the build command.

```powershell
npm.cmd run test:dry               # Check Gherkin and step definitions
npm.cmd run test:smoke             # Run the five smoke scenarios
npm.cmd test                       # Run all scenarios
npm.cmd test -- --tags '@checkout' # Run checkout scenarios
npm.cmd test -- --tags '@voucher' # Run voucher scenarios
npm.cmd test -- --tags '@order-status' # Run Activity counter scenarios
npm.cmd test -- --tags '@VOC-002' # Run a single case by its workbook ID
```

## Test reports

`npm.cmd test` and `npm.cmd run test:smoke` write Cucumber reports to `reports/cucumber.html` and `reports/cucumber.json`. They also save the latest run's results to `reports/allure-results/`. If a scenario fails while a device session is available, the reports include a screenshot and the screen's XML hierarchy.

Generate the Allure dashboard from the workspace root using the same `JAVA_HOME` as the Appium setup.

```powershell
npm.cmd run report:allure
```

Open `reports/allure-report/index.html` in a browser. Use `npm.cmd run test:dry` to check Gherkin and step definitions without starting an emulator session.

### Test evidence screenshots

The Allure report from 17 December 2026 shows 28 passing test cases across seven feature areas.

![Allure overview showing 28 test cases with a 100% pass rate](docs/screenshots/allure-overview.png)

![Allure Suites view showing individual scenario results](docs/screenshots/allure-suites.png)

![Gherkin scenarios for checkout voucher eligibility and discounts](docs/screenshots/voucher-scenarios.png)

## Documentation and test evidence

- [Python smoke test and locator reference](docs/automation.md)
- [Checkout QA evidence for voucher testing](docs/qa-checkout.md)
- [Excel test cases](docs/Meshop-Test-Cases.xls)
- [Smoke test results from 11 November 2026](artifacts/appium/result.json) and [verification report](artifacts/verification.json)
- [Catalog smoke test results from 19 November 2026](artifacts/catalog-appium/result.json) and [verification report](artifacts/catalog-verification.json)
