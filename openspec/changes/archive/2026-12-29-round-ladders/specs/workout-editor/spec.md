# Spec Delta

## MODIFIED Requirements

### Requirement: Modifiers
A modifier SHALL be an optional setting of a block, part or line. The modifiers SHALL be: TIME CAP on a block whose parts are all ROUNDS; REST AT on a FOR TIME or AMRAP block; WORK and STOP AT FIRST MISSED INTERVAL on an EMOM block; REST AFTER on each block but the last of several; REST BETWEEN ROUNDS on a ROUNDS or AMRAP part; EACH REP and LOAD on any line; `+/ROUND` on a non-MAX EMOM line, an AMRAP line, or a ROUNDS line with "same reps" on; MAX on the last line of an EMOM interval.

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

#### Scenario: `+/ROUND` on AMRAP and ROUNDS lines
- **WHEN** a block has an AMRAP part's line, and a ROUNDS part of 5 rounds with "same reps" on
- **THEN** both lines offer `+/ROUND`, and no line of that ROUNDS part does once "same reps" is off

### Requirement: EMOM progression and stop
Each EMOM line that isn't MAX MAY have a `+/ROUND` modifier, its increment, a whole number of reps going up or down; without it, or left empty, the increment is 0. An EMOM MAY have a STOP AT FIRST MISSED INTERVAL modifier, an option that is on while shown. DUPLICATE SHALL keep each line's increment and the option.

#### Scenario: Creating a Death by
- **WHEN** the owner creates an EMOM of 30 minutes with BURPEES 1, adds `+/ROUND` 1 and STOP AT FIRST MISSED INTERVAL, and saves
- **THEN** the saved workout asks for 1, 2, 3, … BURPEES per minute and stops at its first missed minute

#### Scenario: Invalid increment
- **WHEN** the owner sets a line's `+/ROUND` to a non-number and taps SAVE
- **THEN** nothing is saved and that line is flagged

#### Scenario: Duplicating keeps the progression
- **WHEN** the owner duplicates a stopping EMOM with BURPEES 1 (+1)
- **THEN** the copy opens with a `+/ROUND` row of 1 on BURPEES and a STOP AT FIRST MISSED INTERVAL row

## ADDED Requirements

### Requirement: Round increment fields
`+/ROUND` SHALL be one row of a `+` / `-` selector, `+` by default, and a whole number. On an EMOM or ROUNDS line, SAVE SHALL refuse a ladder whose reps would fall below 1 within the workout's intervals or rounds; an AMRAP line has no such check. Turning "same reps" off SHALL write each round's reps from the ladder and remove `+/ROUND`. A ROUNDS part brought down to 1 round SHALL flag it. DUPLICATE SHALL keep the sign.

#### Scenario: Creating a 10 to 1
- **WHEN** the owner creates a 10-round For Time of BURPEES 10, adds `+/ROUND`, taps `-`, enters 1 and saves
- **THEN** the saved workout asks for 10, 9, … 1 BURPEES

#### Scenario: Ladder below 1
- **WHEN** a 10-round For Time of BURPEES 5 has `+/ROUND` -1 and the owner taps SAVE
- **THEN** nothing is saved and that line is flagged

#### Scenario: Descending AMRAP accepted
- **WHEN** an AMRAP line of PULL-UPS 5 has `+/ROUND` -2 and the owner taps SAVE
- **THEN** the workout is saved

#### Scenario: Writing the ladder out
- **WHEN** a 3-round part of BURPEES 10 with `+/ROUND` -2 has "same reps" turned off
- **THEN** the line shows 10, 8 and 6 for its rounds and no `+/ROUND` row

#### Scenario: Duplicating keeps a descending ladder
- **WHEN** the owner duplicates a For Time of BURPEES 10 (-1)
- **THEN** the copy opens with a `+/ROUND` row set to `-` and 1
