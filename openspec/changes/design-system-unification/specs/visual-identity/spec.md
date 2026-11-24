# Spec Delta

## ADDED Requirements

### Requirement: One text style per role
Outside the judging screen and My QR, text that plays the same role SHALL look the same on every screen: same size, same letter spacing and, where the role has one, same line height. Each role SHALL use one of the app's named text styles, from a closed set defined in one place.

#### Scenario: Screen titles
- **WHEN** History, Library, the WOD picker, Settings and the workout editor are shown
- **THEN** their header titles have the same size and letter spacing

#### Scenario: WOD name in a header
- **WHEN** the Library detail, the session setup and the pre-start summary show a workout's name in their header
- **THEN** the name has the same size, letter spacing and line height on all three

#### Scenario: Question screens
- **WHEN** First run, Profile, the role choice, the QR scan choice and Adjust show their title
- **THEN** the titles have the same size and letter spacing

#### Scenario: Close control
- **WHEN** any screen outside judging shows its ✕
- **THEN** it has the same size on every screen

#### Scenario: Judging screen untouched
- **WHEN** a session is being judged
- **THEN** the timer, exercise name, count and progress look as before this change

### Requirement: One look for the primary action
The primary action of a screen SHALL be a button with an Ámbar outline and Ámbar text on the background, with no fill, and its label SHALL have the same size and letter spacing on every screen. A screen SHALL have at most one primary action.

#### Scenario: Saving a workout
- **WHEN** the workout editor is shown
- **THEN** SAVE has an Ámbar outline and Ámbar text and is not filled

#### Scenario: Labels match
- **WHEN** NEW SESSION on the hub, START on the pre-start summary and SAVE PACKAGE on Adjust are shown
- **THEN** their labels have the same size and letter spacing

### Requirement: One pressed feedback
Outside the judging screen, every tappable element SHALL dim to the same opacity while pressed.

#### Scenario: Pressing different controls
- **WHEN** a list row, a ✕ and a primary button are each pressed
- **THEN** each dims to the same opacity while the finger is down
