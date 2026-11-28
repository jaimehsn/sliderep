# Spec Delta

## REMOVED Requirements

### Requirement: Hub
**Reason**: The hub's NEW SESSION now opens the Library, and its LIBRARY entry is removed, since both led to the same workout list (change `start-from-library`). Its scenario "Open Library" no longer applies.
**Migration**: Replaced by "Hub entries" below. The Library is opened with NEW SESSION.

## ADDED Requirements

### Requirement: Hub entries
The hub SHALL show the app name, a profile shortcut, a NEW SESSION action leading to the Library, and HISTORY and SETTINGS entries leading to their screens. It SHALL NOT show a separate LIBRARY entry. Each screen opened directly from the hub SHALL offer a ✕ back to it.

#### Scenario: Start a session
- **WHEN** the owner taps NEW SESSION
- **THEN** the Library is shown, with its WORKOUTS list

#### Scenario: No separate Library entry
- **WHEN** the owner views the hub
- **THEN** it shows NEW SESSION, HISTORY and SETTINGS, and no LIBRARY entry

#### Scenario: Back to the hub
- **WHEN** the owner taps ✕ on the Library opened with NEW SESSION
- **THEN** the hub is shown
