# Spec Delta

## ADDED Requirements

### Requirement: Rest window
A For Time, Chipper or AMRAP block MAY have one rest window: a rest starting at a whole minute of its clock and lasting a whole number of seconds. During the window no rep SHALL count and the position SHALL be kept. The clock SHALL keep running, and the block's duration or cap SHALL count work time, so the block SHALL end that long after it would have. A block finished before the window SHALL never rest. A window overlapping a rest between rounds SHALL NOT add to it.

#### Scenario: Position kept across the window
- **WHEN** a 12-min AMRAP with 60 s of rest at 6:00 is on round 4's PUSH-UPS at 4 of 10 when the clock reaches 6:00
- **THEN** nothing counts until 7:00, and then round 4's PUSH-UPS continue at 4 of 10

#### Scenario: AMRAP end moves
- **WHEN** that AMRAP runs on
- **THEN** it ends at 13:00

#### Scenario: Capped For Time
- **WHEN** a For Time with a 10 min cap and 60 s of rest at 5:00 isn't finished
- **THEN** it ends at its cap at 11:00

#### Scenario: Finished before the window
- **WHEN** a For Time with 60 s of rest at 5:00 is finished at 4:30
- **THEN** it never rests and its TIME is 04:30

#### Scenario: Overlapping a rest between rounds
- **WHEN** a For Time with 60 s of rest between rounds finishes round 2 at 4:40, and has 60 s of rest at 5:00
- **THEN** the rest lasts until 6:00 and round 3 starts then

### Requirement: Rest window in descriptions
A block with a rest window SHALL gain " · <seconds> s rest at <m>:00" in its description, after everything else. Its workout detail and pre-start summary SHALL show "<seconds> s rest at <m>:00" after its duration and, when it has a duration or cap, "<m:ss> total", the length of its clock. Its mode SHALL be unchanged.

#### Scenario: Rested AMRAP description
- **WHEN** an own 12-min AMRAP of PULL-UPS, PUSH-UPS and AIR SQUATS with 60 s of rest at 6:00 is listed
- **THEN** its mode reads 12-MIN AMRAP and its description reads "12 min · pull-ups, push-ups, air squats · 60 s rest at 6:00"

#### Scenario: Detail and pre-start summary
- **WHEN** the owner opens that workout's detail, or reaches its pre-start summary
- **THEN** it reads "12 min · 60 s rest at 6:00 · 13:00 total"

#### Scenario: Uncapped For Time
- **WHEN** a 5-round For Time with no cap and 60 s of rest at 5:00 is opened
- **THEN** its detail reads "60 s rest at 5:00", with no total
