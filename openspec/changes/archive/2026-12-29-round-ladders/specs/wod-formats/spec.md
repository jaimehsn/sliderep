# Spec Delta

## MODIFIED Requirements

### Requirement: Progressive EMOM reps
An EMOM line MAY have an increment, a whole number of reps, positive or negative, 0 by default. The line's target SHALL change by its increment each time its entry of the interval sequence comes round: in the k-th repetition of the sequence (k = 0, 1, 2, …), the target SHALL be the line's reps plus k times its increment.

#### Scenario: Death by
- **WHEN** an EMOM's only interval is BURPEES 1 with increment 1
- **THEN** minute 1 asks for 1 BURPEES, minute 2 for 2, and minute 12 for 12

#### Scenario: Ladder in an alternating sequence
- **WHEN** an EMOM alternates BURPEES 3 with increment 1 and KB SWINGS 10 with increment 2
- **THEN** minutes 1, 3 and 5 ask for 3, 4 and 5 BURPEES, and minutes 2, 4 and 6 ask for 10, 12 and 14 KB SWINGS

#### Scenario: Descending EMOM
- **WHEN** a 10-minute EMOM's only interval is BURPEES 10 with increment -1
- **THEN** minute 1 asks for 10 BURPEES, minute 2 for 9, and minute 10 for 1

## ADDED Requirements

### Requirement: Ladder reps in AMRAP and For Time parts
A line of an AMRAP part, or of a rounds part, MAY have an increment, a whole number of reps, positive or negative. In the part's k-th round (k = 0, 1, 2, …, counted from the part's start) its target SHALL be its reps plus k times its increment, and never below 1. Everything that reads a line's target SHALL follow it: the live count, the splits, the score and accepted no-reps.

#### Scenario: AMRAP ladder
- **WHEN** a 10-min AMRAP of BURPEES 1 with increment 1 runs
- **THEN** round 1 asks for 1 BURPEES, round 2 for 2 and round 5 for 5, and after 15 reps the score reads 5 + 0

#### Scenario: Descending AMRAP stops at 1
- **WHEN** an AMRAP line is PULL-UPS 5 with increment -2
- **THEN** its rounds ask for 5, 3, 1, 1, 1 PULL-UPS

#### Scenario: For Time 10 to 1
- **WHEN** a 10-round For Time of BURPEES 10 with increment -1 is judged
- **THEN** its rounds ask for 10, 9, … 1 BURPEES, and it finishes on the 55th rep

#### Scenario: Ladder counted within its part
- **WHEN** a block of a 1-round buy-in of ROW 1 then an AMRAP of BURPEES 1 with increment 1 reaches the AMRAP
- **THEN** the AMRAP's first round asks for 1 BURPEES

### Requirement: Ladder in the breakdown
A line with an increment SHALL show it after its reps in the exercise breakdown, as "<reps> (+<X>)" or "<reps> (-<X>)", on an AMRAP and on a For Time whose rounds share their lines, as on an EMOM. Modes, descriptions and scores SHALL NOT change.

#### Scenario: Descending For Time breakdown
- **WHEN** the owner opens a 10-round For Time of BURPEES 10 with increment -1
- **THEN** the mode reads "10 ROUNDS FOR TIME" and BURPEES shows "10 (-1)"

#### Scenario: AMRAP ladder breakdown
- **WHEN** the owner opens a 10-min AMRAP of BURPEES 1 with increment 1
- **THEN** BURPEES shows "1 (+1)"
