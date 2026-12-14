@checkout @order-status
Feature: Order counters in Activity

  Background:
    Given the user is signed in with the "normal" demo account

  @ORD-001
  Scenario: A new unpaid bank transfer order increases Belum bayar
    Given the user records the order counters in Activity
    And the user opens checkout for 1 unit of the demo product
    When the user places an order using bank transfer
    And the user opens Activity from Home
    Then the "Belum bayar" counter changes by 1
    And the "Dikemas" counter changes by 0
    And that order appears in the "Belum bayar" group in Activity

  @ORD-002
  Scenario: Paying an unpaid order moves its count from Belum bayar to Dikemas
    Given the user has an unpaid bank transfer order
    And the user records the order counters in Activity
    When the user opens that order from the "Belum bayar" group in Activity
    And the user pays for the order
    And the user opens Activity from Home
    Then the "Belum bayar" counter changes by -1
    And the "Dikemas" counter changes by 1
    And that order appears in the "Dikemas" group in Activity

  @ORD-003
  Scenario: Shipping a packed order moves its count from Dikemas to Dikirim
    Given the user has an unpaid bank transfer order
    And the bank transfer order has been paid
    And the user records the order counters in Activity
    When the user opens that order from the "Dikemas" group in Activity
    And the user simulates shipping through Test Lab
    And the user opens Activity from Home
    Then the "Dikemas" counter changes by -1
    And the "Dikirim" counter changes by 1
    And that order appears in the "Dikirim" group in Activity

  @ORD-004
  Scenario: Confirming receipt moves its count from Dikirim to Selesai
    Given the user has an unpaid bank transfer order
    And the bank transfer order has been paid
    And the order has been shipped through Test Lab
    And the user records the order counters in Activity
    When the user opens that order from the "Dikirim" group in Activity
    And the user marks the shipment as received through Test Lab
    And the user completes the order
    And the user opens Activity from Home
    Then the "Dikirim" counter changes by -1
    And the "Selesai" counter changes by 1
    And that order appears in the "Selesai" group in Activity

  @ORD-005
  Scenario: A failed payment leaves the order in Belum bayar
    Given the user has an unpaid bank transfer order
    And the user records the order counters in Activity
    When the user opens that order from the "Belum bayar" group in Activity
    And the user simulates a failed payment
    Then the payment status is "Payment failed"
    When the user opens Activity from Home
    Then the "Belum bayar" counter changes by 0
    And the "Dikemas" counter changes by 0
    And that order appears in the "Belum bayar" group in Activity
