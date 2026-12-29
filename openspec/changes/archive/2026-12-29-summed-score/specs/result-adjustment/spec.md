# Spec Delta

## MODIFIED Requirements

### Requirement: Accepted no-reps on several blocks
An accepted no-rep SHALL apply to its own block only. It SHALL NOT move any block's start or any rep into another block, and the time it gives back SHALL stay inside its block. The adjusted score SHALL be recomputed from the scoring blocks, each with its own rules, and summed when two or more score.

#### Scenario: No-rep in a block that doesn't score
- **WHEN** the owner accepts a no-rep in a For Time buy-in, which gives back 2 seconds, ahead of a scoring AMRAP
- **THEN** the buy-in's group shows its time 2 seconds earlier, and the AMRAP's group and the score are unchanged

#### Scenario: No-rep in a summed block
- **WHEN** both blocks of two AMRAPs score, the total reads 74 reps, and the owner accepts a no-rep in block 2 that completes its position
- **THEN** the total reads 75 reps and block 1's group is unchanged
