# Spec Delta

## MODIFIED Requirements

### Requirement: Modifiers
A modifier SHALL be an optional setting of a block, part or line. The modifiers SHALL be: TIME CAP on a block whose parts are all ROUNDS; WORK and STOP AT FIRST MISSED INTERVAL on an EMOM block; REST AFTER on each block but the last of several; REST BETWEEN ROUNDS on a ROUNDS or AMRAP part; EACH REP and LOAD on any line; `+/ROUND` on an EMOM line that isn't MAX; MAX on the last line of an EMOM interval.

#### Scenario: Modifiers of an EMOM block
- **WHEN** the owner opens "+ MODIFIER" on an EMOM block of one block with no modifiers
- **THEN** it offers WORK and STOP AT FIRST MISSED INTERVAL, and no TIME CAP or REST AFTER

#### Scenario: MAX only on an interval's last line
- **WHEN** an EMOM interval is BURPEES 8 then POWER SNATCHES 5
- **THEN** "+ MODIFIER" offers MAX on POWER SNATCHES and not on BURPEES

#### Scenario: REST AFTER only before another block
- **WHEN** a workout has two blocks
- **THEN** block 1 offers REST AFTER and block 2 doesn't

#### Scenario: Modifiers of an AMRAP block
- **WHEN** the owner opens "+ MODIFIER" on a one-block AMRAP with no modifiers
- **THEN** it offers REST BETWEEN ROUNDS, and no TIME CAP

### Requirement: Rest fields
An AMRAP part, or a ROUNDS part of 2 rounds or more, MAY have a REST BETWEEN ROUNDS modifier in seconds, and an EMOM a WORK modifier, its work time per interval in seconds. Without them, or left empty, there is no rest. For SAVE to be accepted, REST BETWEEN ROUNDS SHALL be a whole number from 1 to 600 on such a part, and WORK a whole number from 1 to less than EVERY. Switching a part between ROUNDS and AMRAP SHALL keep its rest. DUPLICATE SHALL keep both.

#### Scenario: Creating a rested For Time
- **WHEN** the owner creates a 5-round FOR TIME, adds REST BETWEEN ROUNDS 60, and saves
- **THEN** the saved workout rests 60 seconds between rounds

#### Scenario: Creating a rested AMRAP
- **WHEN** the owner creates a 12-minute AMRAP, adds REST BETWEEN ROUNDS 30, and saves
- **THEN** the saved workout rests 30 seconds after each round

#### Scenario: Creating a Tabata
- **WHEN** the owner creates an EMOM with EVERY 30 and INTERVALS 8, adds WORK 20, and saves
- **THEN** the saved workout has 20 seconds of work and 10 of rest in each interval

#### Scenario: Work not shorter than the interval
- **WHEN** the owner sets WORK to 30 with EVERY 30 and taps SAVE
- **THEN** nothing is saved and the work time is flagged

#### Scenario: Rest offered from 2 rounds
- **WHEN** a ROUNDS part has 1 round and no rest
- **THEN** "+ MODIFIER" doesn't offer REST BETWEEN ROUNDS for it

#### Scenario: Rest on one round
- **WHEN** a part with REST BETWEEN ROUNDS 60 is set to 1 round and the owner taps SAVE
- **THEN** nothing is saved and the rest is flagged

#### Scenario: Invalid AMRAP rest
- **WHEN** an AMRAP part has REST BETWEEN ROUNDS 700 and the owner taps SAVE
- **THEN** nothing is saved and the rest is flagged

#### Scenario: Switching kind keeps the rest
- **WHEN** an AMRAP part with REST BETWEEN ROUNDS 30 is switched to ROUNDS
- **THEN** the part shows a REST BETWEEN ROUNDS row set to 30

#### Scenario: Duplicating keeps the rest
- **WHEN** the owner duplicates a Tabata, or an AMRAP with 30 s of rest
- **THEN** the editor opens with a WORK row set to 20, or a REST BETWEEN ROUNDS row set to 30
