# Appium Android / UiAutomator2

The app exposes each `Semantics(identifier: ...)` as an Android `resource-id`.
The UI assertions match the Indonesian labels, messages, and hints displayed
by the test APK.
[Flutter Semantics identifier](https://api.flutter.dev/flutter/semantics/SemanticsProperties/identifier.html).

The sign-in inputs use `android.widget.EditText` and accept native input.
The smoke test dismisses the keyboard with the `done` editor action, which
keeps the form open on the tested emulator.
Some button IDs are on an enclosing `android.view.View` with a labeled Button
child. Clicking within the enclosing view's bounds worked in testing. Locate
those controls by ID so the locator works with the wrapper view. Statuses and
totals usually use `content-desc`, while inputs use `text` or `hint`.

Flutter uses IDs without a package prefix. Set
`disableIdLocatorAutocompletion: true` in UiAutomator2 to locate them by
`resource-id`. The `accessibility id` strategy searches `content-desc`.
[UiAutomator2 driver settings](https://github.com/appium/appium-uiautomator2-driver/blob/master/docs/reference/settings.md).

The Gherkin suite lives in `features/`. The workspace setup covers starting
Appium and installing the test APK. [Cucumber setup](../README.md)

## Run the Python smoke test

`automation/appium_smoke.py` uses the Python standard library to send W3C
WebDriver commands. With the Appium server running and **Meongshop Appium**
installed, run the script from the root of `Meshop Testing Appium`.
Use `--reset-data` to start with clean seed data for the test package
`id.meshop.meshop.appium`.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SERIAL = 'emulator-5554'
$env:APPIUM_SERVER = 'http://127.0.0.1:4725'
$env:APPIUM_OUTPUT = 'reports/python-smoke'
python automation/appium_smoke.py --reset-data
```

The script reads seed data from the sibling `Meshop` directory or from
`MESHOP_SOURCE`. If you use a test APK from a different location, set
`APPIUM_APK` so the report can record its checksum.

To use the main APK on a dedicated test emulator, set `APPIUM_PACKAGE` to
`id.meshop.meshop`. The `--reset-data` flag clears data for the configured
package on the selected emulator. Run `adb devices` to check the emulator serial.

The script selects an in-stock variant from the active seed data. It checks
blocked, VIP, and normal sign-ins, invalid passwords, demo account autofill,
starting balances, the gallery, required variants, the cart and address, expired
and valid vouchers, and the total based on seeded prices, shipping, and vouchers.
It also checks payment failure and retry, shipping, completion, reviews, the
shipping count in Activity, app restart, and the Test Lab delay, one-time
catalog error, retry, and reset confirmation.

The script stores screenshots and native XML in `APPIUM_OUTPUT`. It writes
`result.json` after all assertions pass. `located_ids.json` lists the IDs found
during the run. `verified_locators.json` records IDs, classes, labels, and text
from the XML checkpoints.

Use a separate output directory for a new catalog test run.

```powershell
$env:APPIUM_OUTPUT = 'reports/python-catalog'
python automation/appium_smoke.py --reset-data
```

With the 19 November workbook, the test uses product `hp` and variant
`spnm-navy`, with an expected total of Rp5.996.000. The business unit test
fixture uses the earlier demo catalog. `test/catalog_seed_test.dart` in the
Meshop project tests the bundled user seed data.

The same sign-in controls are available through the Appium Python Client.

```python
driver.update_settings({'disableIdLocatorAutocompletion': True})
driver.find_element(AppiumBy.ID, 'login_email_input').send_keys('normal@meshop.id')
driver.find_element(AppiumBy.ID, 'login_password_input').send_keys('pass1234')
driver.find_element(AppiumBy.ID, 'login_submit_button').click()
```

You can also locate the sign-in field with Android UIAutomator
`new UiSelector().resourceId("login_email_input")` or XPath
`//*[@resource-id='login_email_input']`. The verification run used the bundled
W3C client. Scroll to bring lazily built ListView or SliverGrid elements into
view, and wait for the `app_notice` notification to disappear before interacting.

## Stable locators

Product, variant, and store IDs come from the seed data. The app generates
address and order IDs when creating those records. Read the IDs from the
checkout results or the UI hierarchy. A cart line ID combines the product ID
with the variant ID, using `base` for a product without variants.

| Area | Identifier or pattern |
| --- | --- |
| Bottom navigation | `nav_home`, `nav_activity`, `nav_test_lab`, `nav_account` |
| Activity | `activity_orders_button`, `activity_orders_{unpaid/packing/shipping/completed}_button`, `activity_login_button` |
| Account | `account_login_button`, `account_orders_button`, `account_addresses_button`, `account_wishlist_button`, `account_edit_profile_button`, `account_logout_button` |
| Sign-in | `login_email_input`, `login_password_input`, `login_submit_button`, `login_error`, `login_import_guest_checkbox`, `login_demo-{user/blocked/vip}_button` |
| Profile | `profile_name_input`, `profile_save_button` |
| Catalog | `nav_cart` (Home), `catalog_search_input`, `catalog_clear_search_button`, `catalog_refresh_button` (store catalog), `catalog_retry_button`, `catalog_sort_input`, `catalog_filter_button`, `catalog_result_count`, `catalog_reset_filter_button` |
| Filter | `filter_category_input`, `filter_min_price_input`, `filter_max_price_input`, `filter_stock_switch`, `filter_apply_button` |
| Category | `category_{id}_button` (Home) |
| Product | `product_{id}_card`, `product_{id}_price`, `product_{id}_stock` |
| Product actions | `product_{id}_add_cart_button`, `_buy_now_button`, `_wishlist_button`, `_store_button`, `product_cart_button`, `product_gallery_previous`, `product_gallery_next` |
| Variant and quantity panel | `product_{id}_variant_{variantId}`, `product_{id}_quantity`, `product_{id}_purchase_confirm_button`, `product_{id}_purchase_close_button`, `product_{id}_purchase_error` |
| Quantity | Quantity button IDs end in `_increase` or `_decrease` |
| Store and wishlist | `store_{id}_products_button`, `store_product_{id}_button`, `wishlist_{id}_item`, `wishlist_{id}_remove_button` |
| Cart | `cart_select_all_checkbox`, `cart_store_{storeId}_button`, `cart_{lineId}_selected_checkbox`, `cart_{lineId}_quantity`, `cart_{lineId}_remove_button`, `cart_selected_total`, `cart_checkout_button` |
| Address | `address_add_button`, `address_empty_add_button`, `address_recipient_input`, `address_phone_input`, `address_city_input`, `address_postal_input`, `address_detail_input`, `address_save_button` |
| Address actions | `address_{id}_select_button`, `_edit_button`, `_primary_button`, `_delete_button`, `address_delete_confirm_button` |
| Checkout | `checkout_address_button`, `checkout_selected_address`, `checkout_{storeId}_note_input`, `checkout_shipping_input`, `checkout_payment_input`, `checkout_final_total`, `checkout_submit_button` |
| Checkout vouchers | `checkout_voucher_input`, `checkout_apply_voucher_button`, `checkout_remove_voucher_button`, `checkout_list_vouchers_button`, `checkout_active_voucher` |
| Voucher list | `voucher_{code}_card` |
| Checkout errors | `checkout_voucher_error`, `checkout_validation_error`, `checkout_submit_error` |
| Payment | `payment_next_result_input`, `payment_result_{success/failed/pending/expired}_option`, `payment_method_{bank/wallet/cod}_option`, `order_{id}_pay_button` |
| Orders | `orders_refresh_button`, `orders_status_filter`, `order_{id}_card`, `order_{id}_refresh_button`, `order_{id}_fulfillment_status`, `order_{id}_payment_status` |
| Order actions | `order_{id}_cancel_button`, `_complete_button`, `_reorder_button`, `_lab_button`, `order_cancel_confirm_button` |
| Returns | `order_{id}_return_button`, `return_reason_{damaged/missing}_option`, `return_submit_button`, `order_{id}_return_reason` |
| Balance | `account_balance_amount`, `checkout_balance_amount`, `payment_method_balance_option`, `lab_balance_input`, `lab_balance_save_button` |
| Reviews | `order_{orderId}_{lineId}_review_button`, `order_{orderId}_{lineId}_reviewed`, `review_rating_{1..5}_button`, `review_comment_input`, `review_submit_button` |
| Lab | `lab_active_config`, `lab_delay_input`, `lab_delay_save_button`, `lab_error_operation_input`, `lab_trigger_error_button`, `lab_clear_error_button`, `lab_payment_result_input` |
| Test Lab sections | `lab_order_section`, `lab_active_config_section`, `lab_mock_section`, `lab_payment_section`, `lab_clock_section`, `lab_stock_section`, `lab_reset_section` |
| Clock and animations | `lab_clock_input`, `lab_clock_save_button`, `lab_clock_advance_button`, `lab_clock_reset_button`, `lab_disable_animations_switch` |
| Test Lab stock | `lab_stock_product_input`, `lab_stock_variant_input`, `lab_stock_quantity_input`, `lab_stock_save_button` |
| Test Lab orders | `lab_order_input`, `lab_order_status_input`, `lab_order_transition_button` |
| Test Lab reset | `lab_reset_session_button`, `lab_reset_data_button`, `lab_reset_confirm_button` |
| Notifications | `app_notice` |

The table lists all implemented patterns. The run manifests show the IDs
observed or used during verification. Verification so far covers emulator
runs. Physical device testing and a full TalkBack audit are pending.
