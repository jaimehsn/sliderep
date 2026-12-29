# Spec Delta

## ADDED Requirements

### Requirement: Results with a rest window
A block with a rest window SHALL be scored as without one. A For Time's TIME and every lap that spans the window SHALL include it. A rep recorded during the window SHALL NOT count in any score or split, with or without adjustments.

#### Scenario: Time across the window
- **WHEN** a For Time with 60 s of rest at 5:00 finishes its last rep at 9:30
- **THEN** the score reads TIME 09:30

#### Scenario: AMRAP across the window
- **WHEN** a 12-min AMRAP with 60 s of rest at 6:00 ends with 8 complete rounds and 7 reps of the 9th
- **THEN** the score reads 8 + 7

#### Scenario: Lap spanning the window
- **WHEN** round 4's PUSH-UPS start at 5:40 and reach 10 at 7:20, across a window from 6:00 to 7:00
- **THEN** that split's lap includes the 60 s of rest
