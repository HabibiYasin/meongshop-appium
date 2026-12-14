@store
Feature: Storefront product browsing

  Background:
    Given the user opens the 7 Kilo storefront from the striped shirt

  @STO-001
  Scenario: Store search excludes products from other stores and can be cleared
    Then the storefront shows 3 products
    When the user searches the storefront for "Duneworm"
    Then the storefront has no matching products
    When the user clears the storefront search
    Then the storefront shows 3 products

  @STO-002
  Scenario: Open the details of a product found in the storefront
    When the user searches the storefront for "Striped Kaos"
    Then the storefront shows 1 product
    When the user opens the striped shirt from the storefront grid
    Then the striped shirt detail page is displayed
