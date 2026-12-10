@test-lab
Feature: Test Lab error simulation and data reset

  Scenario: The catalog recovers after a one-time error
    Given the user is in the Test Lab mock settings
    When the user sets a 100 ms delay and triggers a one-time catalog error
    And the user refreshes the catalog
    Then the catalog shows a retry button
    When the user retries loading the catalog
    Then the demo product appears in the search results

  Scenario: Confirming a data reset restores the session and default settings
    Given the user is signed in with the "normal" demo account
    And the user is in the Test Lab mock settings
    When the user sets a 100 ms delay
    Then Test Lab shows a delay of 100 ms
    When the user confirms the data reset
    Then Test Lab shows a guest session with no delay or errors
    And the Account page offers a sign-in button
