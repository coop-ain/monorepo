Feature: Game Search
  As a user
  I want to search for games
  So that I can find games I'm interested in

  Background:
    Given I am on the home page

  Scenario: Search for a popular game
    When I search for "Cyberpunk 2077"
    And I wait for search results to load
    Then I should see game results
    And the first game result should contain "Cyberpunk"

  Scenario: Search for a game that doesn't exist
    When I search for "NonExistentGameXYZ123"
    And I wait for search results to load
    Then I should see no game results

  Scenario: Empty search should show all games
    When I clear the search field
    And I wait for search results to load
    Then I should see game results