@checkout
Feature: Checkout and order completion

  Background:
    Given the user is signed in with the "normal" demo account

  @smoke
  Scenario: Checkout calculates the total using a new address and a valid voucher
    Given the user opens checkout for 2 units of the demo product
    When the user adds and selects a new shipping address
    Then checkout shows the new recipient's name
    When the user applies voucher "LAMA"
    Then checkout rejects the voucher as expired
    When the user selects voucher "DEMO20" from the list
    Then checkout shows "DEMO20" as the active voucher
    And the payment total matches the price, shipping cost, and discount
    When the user places an order using bank transfer
    Then the order status is "Unpaid"

  Scenario: Retry a failed payment
    Given the user has an unpaid bank transfer order
    When the user simulates a failed payment
    Then the payment status is "Payment failed"
    And the order status is "Unpaid"
    When the user retries the payment
    Then the payment status is "Paid (simulation)"
    And the order status is "Packing"

  Scenario: A completed order can be reviewed and appears after restarting the app
    Given the user has an unpaid bank transfer order
    When the user pays for the order
    And the user simulates shipping through Test Lab
    And the user completes the order
    Then the order status is "Completed"
    When the user submits a review for the purchased product
    Then the review appears in the order details
    When the user restarts the app and opens the completed orders list
    Then the same order still appears with status "Completed"
