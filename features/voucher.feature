@checkout @voucher
Feature: Checkout voucher eligibility and discounts

  @VOC-001
  Scenario: DEMO20 applies at the exact minimum subtotal
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 100000 rupiah
    When the user selects voucher "DEMO20" from the list
    Then checkout shows "DEMO20" as the active voucher
    And checkout shows subtotal 100000 rupiah, discount 20000 rupiah, and the recalculated total

  @VOC-002
  Scenario: DEMO20 is rejected one rupiah below the minimum subtotal
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 99999 rupiah
    When the user applies voucher "DEMO20"
    Then checkout shows the voucher error "Minimum belanja voucher Rp100000."
    And checkout has no active voucher
    And checkout shows subtotal 99999 rupiah, discount 0 rupiah, and the recalculated total

  @VOC-003
  Scenario: HEMAT10 caps a 50000 rupiah discount at 30000 rupiah
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 500000 rupiah
    When the user applies voucher "HEMAT10"
    Then checkout shows "HEMAT10" as the active voucher
    And checkout shows subtotal 500000 rupiah, discount 30000 rupiah, and the recalculated total

  @VOC-004
  Scenario: VIPBOSS is rejected for a Normal account
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 500000 rupiah
    When the user applies voucher "VIPBOSS"
    Then checkout shows the voucher error "Voucher ini khusus akun VIP."
    And checkout has no active voucher
    And checkout shows subtotal 500000 rupiah, discount 0 rupiah, and the recalculated total

  @VOC-005
  Scenario: Expired voucher LAMA is rejected
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 500000 rupiah
    When the user applies voucher "LAMA"
    Then checkout shows the voucher error "Voucher sudah kedaluwarsa."
    And checkout has no active voucher
    And checkout shows subtotal 500000 rupiah, discount 0 rupiah, and the recalculated total

  @VOC-006
  Scenario: VIPBOSS applies for a VIP account
    Given the user is signed in with the "vip" demo account
    And checkout contains one voucher test item priced at 500000 rupiah
    When the user selects voucher "VIPBOSS" from the list
    Then checkout shows "VIPBOSS" as the active voucher
    And checkout shows subtotal 500000 rupiah, discount 100000 rupiah, and the recalculated total

  @VOC-007
  Scenario: An unknown voucher code is rejected
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 500000 rupiah
    When the user applies voucher "QA-TIDAK-ADA"
    Then checkout shows the voucher error "Kode voucher tidak ditemukan."
    And checkout has no active voucher
    And checkout shows subtotal 500000 rupiah, discount 0 rupiah, and the recalculated total

  @VOC-008
  Scenario: Removing an active voucher restores the total
    Given the user is signed in with the "normal" demo account
    And checkout contains one voucher test item priced at 100000 rupiah
    And the user applies voucher "DEMO20"
    And checkout shows "DEMO20" as the active voucher
    And checkout shows subtotal 100000 rupiah, discount 20000 rupiah, and the recalculated total
    When the user removes the active voucher
    Then checkout has no active voucher
    And checkout shows subtotal 100000 rupiah, discount 0 rupiah, and the recalculated total
