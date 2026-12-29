# Spec Delta

## MODIFIED Requirements

### Requirement: Results of several blocks
A workout of several blocks with one scoring block SHALL be scored by that block alone, with its own rules and its block-local times. With two or more, it SHALL have a summed score. The splits SHALL be grouped by block in order, each group headed by "BLOCK <n> · <mode> · <its result>", with that block's times counted from its own start.

#### Scenario: Scoring AMRAP between two blocks of BURPEES
- **WHEN** the buy-in ends at 2:10, the scoring 12-min AMRAP ends with 7 rounds and 12 reps, and the cash-out takes 1:50
- **THEN** the score reads 7 + 12, and the groups are headed "BLOCK 1 · FOR TIME · 02:10", "BLOCK 2 · 12-MIN AMRAP · 7 + 12" and "BLOCK 3 · FOR TIME · 01:50"

#### Scenario: Scoring For Time is timed from its own start
- **WHEN** a 12-min AMRAP is followed by a scoring For Time that finishes 4:05 after its start
- **THEN** the score reads TIME 04:05

#### Scenario: Groups keep their own results when summed
- **WHEN** a 4-min AMRAP of BURPEES 10 and a 4-min AMRAP of AIR SQUATS 15 both score, ending with 3 + 4 and 2 + 10
- **THEN** the groups are headed "BLOCK 1 · 4-MIN AMRAP · 3 + 4" and "BLOCK 2 · 4-MIN AMRAP · 2 + 10"

## ADDED Requirements

### Requirement: Summed score
A summed score SHALL be labelled TOTAL and read "<N> reps", N being every rep the scoring blocks counted, whatever their format; a rep during a rest never counts. Reps on a MAX line with a segment SHALL be added in its unit, one total per unit in the order units first appear, joined by " · ". Blocks that don't score SHALL NOT count.

#### Scenario: Two AMRAPs
- **WHEN** a 4-min AMRAP of BURPEES 10 and a 4-min AMRAP of AIR SQUATS 15 both score, ending with 3 + 4 and 2 + 10
- **THEN** the score reads TOTAL 74 reps

#### Scenario: A finished For Time counts all its reps
- **WHEN** a scoring 1-round For Time of BURPEES 20 is followed by a scoring 4-min AMRAP of AIR SQUATS 15 ending with 2 + 10
- **THEN** the score reads TOTAL 60 reps

#### Scenario: Unmarked buy-in
- **WHEN** a For Time of BURPEES 20 that doesn't score is followed by two scoring AMRAPs with 30 and 40 valid reps
- **THEN** the score reads TOTAL 70 reps

#### Scenario: Units
- **WHEN** two scoring EMOM blocks end with a MAX ROW of 5 m segments with 12 valid reps, and 38 valid reps on other lines and MAX lines without a segment
- **THEN** the score reads TOTAL 60 m · 38 reps
