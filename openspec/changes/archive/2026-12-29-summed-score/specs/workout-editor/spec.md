# Spec Delta

## MODIFIED Requirements

### Requirement: Several blocks
"+ BLOCK" SHALL add a new block after the last, and each block but the only one SHALL have a remove action. Each block SHALL have its own format and parameters. Each block but the last SHALL offer a REST AFTER modifier, from 1 to 600 seconds. With several blocks, each SHALL have a SCORES checkbox, block 1 checked by default; the last checked one SHALL NOT uncheck. With one block, there SHALL be no block header. DUPLICATE SHALL keep every block.

#### Scenario: Buy-in and AMRAP
- **WHEN** the owner sets block 1 to a 1-round FOR TIME of BURPEES 20, adds a block, sets it to a 12-minute AMRAP, checks its SCORES, unchecks block 1's and saves
- **THEN** the saved workout has the two blocks and block 2 scores

#### Scenario: Two scoring blocks
- **WHEN** the owner checks SCORES on both blocks of two AMRAPs and saves
- **THEN** the saved workout scores both blocks

#### Scenario: Last checked SCORES stays
- **WHEN** only block 1's SCORES is checked and the owner taps it
- **THEN** it stays checked

#### Scenario: Removing a block
- **WHEN** the owner removes block 2 of three
- **THEN** block 3 becomes block 2, every SCORES checkbox stays on the block it was on, and block 1 gets it when the removed block had the only one

#### Scenario: Removing the last block drops the rest before it
- **WHEN** block 1 of two has REST AFTER 120 and the owner removes block 2
- **THEN** block 1 shows no REST AFTER row

#### Scenario: Invalid block
- **WHEN** block 2 has no exercise and the owner taps SAVE
- **THEN** nothing is saved and block 2 is flagged

#### Scenario: Duplicating keeps the blocks
- **WHEN** the owner duplicates a workout of three blocks with a rest after block 1 and blocks 2 and 3 scoring
- **THEN** the editor opens with the three blocks, a REST AFTER row on block 1 and SCORES checked on blocks 2 and 3
