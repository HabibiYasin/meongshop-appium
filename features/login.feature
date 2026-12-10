@account
Feature: Demo account sign-in
  Users can sign in based on their account status.

  Background:
    Given the user is on the sign-in screen

  @smoke
  Scenario Outline: Active accounts show their starting balance
    When the user signs in with the "<account>" demo account
    Then the Account page shows the "<account>" demo account name
    And the starting balance is "<balance>"

    Examples:
      | account | balance       |
      | normal  | Rp10.000.000  |
      | vip     | Rp100.000.000 |

  Scenario: A blocked account cannot sign in
    When the user signs in with the "blocked" demo account
    Then sign-in fails with a blocked account message

  Scenario: An incorrect password is rejected
    When the user attempts to sign in as "normal@meshop.id" with password "wrong-password"
    Then sign-in fails with an invalid credentials message
