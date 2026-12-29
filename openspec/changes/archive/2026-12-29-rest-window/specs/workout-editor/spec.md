# Spec Delta

## MODIFIED Requirements

### Requirement: Modifiers
A modifier SHALL be an optional setting of a block, part or line. The modifiers SHALL be: TIME CAP on a block whose parts are all ROUNDS; REST AT on a FOR TIME or AMRAP block; WORK and STOP AT FIRST MISSED INTERVAL on an EMOM block; REST AFTER on each block but the last of several; REST BETWEEN ROUNDS on a ROUNDS or AMRAP part; EACH REP and LOAD on any line; `+/ROUND` on an EMOM line that isn't MAX; MAX on the last line of an EMOM interval.

#### Scenario: Modifiers of an EMOM block
- **WHEN** the owner opens "+ MODIFIER" on an EMOM block of one block with no modifiers
- **THEN** it offers WORK and STOP AT FIRST MISSED INTERVAL, and no TIME CAP, REST AT or REST AFTER

#### Scenario: MAX only on an interval's last line
- **WHEN** an EMOM interval is BURPEES 8 then POWER SNATCHES 5
- **THEN** "+ MODIFIER" offers MAX on POWER SNATCHES and not on BURPEES

#### Scenario: REST AFTER only before another block
- **WHEN** a workout has two blocks
- **THEN** block 1 offers REST AFTER and block 2 doesn't

#### Scenario: Modifiers of an AMRAP block
- **WHEN** the owner opens "+ MODIFIER" on a one-block AMRAP with no modifiers
- **THEN** it offers REST AT and REST BETWEEN ROUNDS, and no TIME CAP

## ADDED Requirements

### Requirement: Rest window fields
REST AT SHALL be one row of two fields: AT, in whole minutes, and REST, in seconds. Left empty, there is no window. When set, AT SHALL be a whole number of at least 1 and, on a block with a duration or cap, below it, and REST a whole number from 1 to 600, for SAVE to be accepted. With a valid duration or cap and window, the block SHALL show `TOTAL m:ss`, the length of its clock. DUPLICATE SHALL keep the window.

#### Scenario: Creating a rested AMRAP
- **WHEN** the owner creates a 12-minute AMRAP, adds REST AT 6 with REST 60, and saves
- **THEN** the block showed TOTAL 13:00 and the saved workout rests 60 seconds at 6:00

#### Scenario: Window after the end
- **WHEN** a 12-minute AMRAP has REST AT 12 and the owner taps SAVE
- **THEN** nothing is saved and AT is flagged

#### Scenario: Invalid rest
- **WHEN** REST AT has REST 700 and the owner taps SAVE
- **THEN** nothing is saved and REST is flagged

#### Scenario: Duplicating keeps the window
- **WHEN** the owner duplicates that AMRAP
- **THEN** the editor opens with a REST AT row set to 6 and 60
