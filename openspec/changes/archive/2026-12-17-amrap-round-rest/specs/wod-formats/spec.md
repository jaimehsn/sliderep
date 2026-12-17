# Spec Delta

## ADDED Requirements

### Requirement: AMRAP rest between rounds
An AMRAP, or an AMRAP part ending a block of several parts, MAY have a rest between rounds, in whole seconds. After each round's last valid rep, the rest SHALL last that long before the next round starts. The clock SHALL keep running through every rest, which uses the AMRAP's time; when the AMRAP's time ends during a rest, it SHALL be complete. There SHALL be no rest between a part before the AMRAP and its first round.

#### Scenario: Rest after a round
- **WHEN** round 1 of a 12-min AMRAP with 30 s of rest ends on a valid rep at 1:10
- **THEN** round 2 starts at 1:40

#### Scenario: Time ends during a rest
- **WHEN** round 9 of that AMRAP ends at 11:50
- **THEN** the AMRAP is complete at 12:00 with no reps in round 10

#### Scenario: No rest after the buy-in
- **WHEN** a block of 50 ROW then a 12-min AMRAP with 30 s of rest finishes its ROW at 3:00
- **THEN** the AMRAP's first round starts at 3:00, and its rests start after its rounds

### Requirement: AMRAP rest in descriptions
A rested AMRAP's description SHALL gain " · <seconds> s rest" after its exercise names, its workout detail and pre-start summary SHALL show "<seconds> s rest between rounds" after its duration, an AMRAP part's title SHALL read "PART <n> · AMRAP · <seconds> s REST", and its mode SHALL be unchanged.

#### Scenario: Rested AMRAP description
- **WHEN** an own 12-min AMRAP of PULL-UPS, PUSH-UPS and AIR SQUATS with 30 s of rest is listed
- **THEN** its mode reads 12-MIN AMRAP and its description reads "12 min · pull-ups, push-ups, air squats · 30 s rest"

#### Scenario: Rest on the detail and pre-start summary
- **WHEN** the owner opens that workout's detail, or reaches its pre-start summary
- **THEN** it reads "12 min · 30 s rest between rounds"

#### Scenario: Rested AMRAP part
- **WHEN** a block of 50 ROW then that AMRAP is shown
- **THEN** its parts read "PART 1" and "PART 2 · AMRAP · 30 s REST", and its description reads "50 row → amrap · pull-ups, push-ups, air squats · 30 s rest"
