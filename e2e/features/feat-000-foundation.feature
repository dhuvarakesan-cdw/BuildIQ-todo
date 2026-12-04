Feature: FEAT-000 Application Foundation

  @FEAT-000 @FAC-001
  Scenario: Load the shell and check service health during local development
    Given the local frontend and API are running in development mode
    When a visitor opens the development site and an operator checks service health through its origin
    Then the visitor sees the application shell
    And the health check succeeds with only a generic healthy status and no private data

  @FEAT-000 @FAC-001
  Scenario: Load the built shell and API from one origin
    Given the production build is running as one deployable service
    When a visitor opens the site and an operator checks its health API on the same origin
    Then the application shell and its built assets load from that origin
    And the health check succeeds with only a generic healthy status and no private data

  @FEAT-000 @FAC-002
  Scenario: Navigate the shell with a keyboard on desktop
    Given a keyboard user opens the shell in a desktop-sized browser with the light theme active
    When the user tabs to the skip link and activates it
    Then the skip link is visible while focused and activation moves focus to the main content
    When the user navigates to the theme control using only the keyboard and activates it twice
    Then the control shows visible keyboard focus and the theme changes to dark and back to light
    And the shell fits the browser width without horizontal scrolling in either theme

  @FEAT-000 @FAC-002
  Scenario: Navigate the shell with a keyboard at mobile width
    Given a keyboard user opens the shell in a mobile-sized browser with the light theme active
    When the user tabs to the skip link and activates it
    Then the skip link is visible while focused and activation moves focus to the main content
    When the user navigates to the theme control using only the keyboard and activates it twice
    Then the control shows visible keyboard focus and the theme changes to dark and back to light
    And the shell fits the browser width without horizontal scrolling in either theme

  @FEAT-000 @FAC-003
  Scenario: Review the hosted environment layout in the Blueprint
    Given the operator has the Render Blueprint for hosted test and pilot
    When the operator reviews the web service and storage settings
    Then each hosted environment is configured for exactly one web instance
    And each environment has its own persistent disk for its database

  @FEAT-000 @FAC-003
  Scenario: Correlate request outcomes without exposing private data
    Given an operator can review hosted test response headers and application diagnostics
    When the operator checks service health and makes a request to an unknown API route with a harmless synthetic query marker
    Then each response's request identifier matches a diagnostic entry with the corresponding outcome
    And the successful health check and the rejected request are distinguishable
    And the diagnostics contain no raw query marker, credentials, or private user data

  @FEAT-000 @FAC-003
  Scenario: Approve a candidate with complete release evidence
    Given the reviewer has evidence for one release candidate
    When the reviewer confirms the build, frontend lint, backend lint, and critical-path tests passed
    And the reviewer confirms the complete security scan has no high or critical findings
    And the reviewer confirms the dependency bills of materials cover both applications
    Then the candidate passes the release evidence gate

  @FEAT-000 @FAC-003
  Scenario: Block candidates with high or critical findings
    Given two release candidates have otherwise complete and passing evidence
    And the security scan reports a high finding for one candidate and a critical finding for the other
    When the reviewer applies the release evidence gate
    Then neither candidate is eligible for release

  @FEAT-000 @FAC-003
  Scenario: Block a candidate with incomplete release evidence
    Given a candidate has passing checks and no high or critical findings
    But its backend dependency bill of materials is missing
    When the reviewer applies the release evidence gate
    Then the candidate is not eligible for release
