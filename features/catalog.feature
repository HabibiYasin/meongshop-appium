@catalog
Feature: Product search and selection

  @smoke
  Scenario: Find a product by name
    When the user searches for the demo product by name
    Then the search results contain only the demo product

  Scenario: Clearing a search with no matches restores the catalog
    When the user searches for "meshop-bdd-no-match-99999"
    Then the catalog shows the no matches message
    When the user clears the search query
    Then the demo product appears in the search results

  Scenario: Browse product photos
    Given the user opens the demo product
    When the user opens the next photo
    Then the gallery shows photo 2
    When the user opens the previous photo
    Then the gallery shows photo 1

  @smoke
  Scenario: Adding a product to the cart requires a variant
    Given the user opens the demo product
    When the user tries to add the product without selecting a variant
    Then the app prompts the user to select a variant
    When the user selects an available variant and adds 2 units
    And the user opens the cart from the product details
    Then the cart contains 2 units of the selected variant
