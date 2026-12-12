# Spec Delta

## ADDED Requirements

### Requirement: Modifiers
A modifier SHALL be an optional setting of a block, part or line. The modifiers SHALL be: TIME CAP on a block whose parts are all ROUNDS; WORK and STOP AT FIRST MISSED INTERVAL on an EMOM block; REST AFTER on each block but the last of several; REST BETWEEN ROUNDS on a ROUNDS part; EACH REP and LOAD on any line; `+/ROUND` on an EMOM line that isn't MAX; MAX on the last line of an EMOM interval.

#### Scenario: Modifiers of an EMOM block
- **WHEN** the owner opens "+ MODIFIER" on an EMOM block of one block with no modifiers
- **THEN** it offers WORK and STOP AT FIRST MISSED INTERVAL, and no TIME CAP or REST AFTER

#### Scenario: MAX only on an interval's last line
- **WHEN** an EMOM interval is BURPEES 8 then POWER SNATCHES 5
- **THEN** "+ MODIFIER" offers MAX on POWER SNATCHES and not on BURPEES

#### Scenario: REST AFTER only before another block
- **WHEN** a workout has two blocks
- **THEN** block 1 offers REST AFTER and block 2 doesn't

### Requirement: Showing modifiers
Each block, part and line SHALL show only the modifiers it has, each as a row with its value, when it has one, and a ✕. Required settings SHALL stay visible: EVERY, INTERVALS, ROUNDS, an AMRAP block's duration and reps. A block SHALL show its template, then its parameters, then its modifiers, then its exercises; a line its exercise, then its reps, then its modifiers. A block of one part SHALL show its block and part modifiers together.

#### Scenario: A plain For Time
- **WHEN** the owner opens a new FOR TIME block
- **THEN** it shows ROUNDS and "same reps every round", and no TIME CAP, REST or load field

#### Scenario: Editing a workout shows its modifiers
- **WHEN** the owner duplicates a 5-round FOR TIME with a 12 min cap and a 60 s rest between rounds
- **THEN** the block shows a TIME CAP row set to 12 and a REST BETWEEN ROUNDS row set to 60

#### Scenario: One part, one menu
- **WHEN** a block holds a single ROUNDS part of 5 rounds
- **THEN** one "+ MODIFIER" offers both TIME CAP and REST BETWEEN ROUNDS

### Requirement: Adding and removing a modifier
"+ MODIFIER" SHALL offer only the modifiers that apply at its level and aren't shown yet; with none left it SHALL NOT be shown. Picking one SHALL show its row: empty when it takes a value, on when it is an option. ✕ SHALL remove the row and clear its value. A modifier added but left empty SHALL save as none, with no problem flagged. Each modifier SHALL keep the range and validation of the field it replaces.

#### Scenario: Adding a time cap
- **WHEN** the owner adds TIME CAP to a FOR TIME block, sets it to 10 and saves
- **THEN** the workout is saved with a 10 min cap

#### Scenario: Removing a modifier
- **WHEN** the owner removes the LOAD row of a line set to 95/65 LB and saves
- **THEN** the line is saved with no load

#### Scenario: Added but empty
- **WHEN** the owner adds REST BETWEEN ROUNDS, leaves it empty and saves
- **THEN** the workout is saved with no rest

#### Scenario: Nothing left to add
- **WHEN** a non-MAX EMOM line has EACH REP, LOAD and `+/ROUND`, and isn't its interval's last line
- **THEN** the line shows no "+ MODIFIER"

## MODIFIED Requirements

### Requirement: Workout editor
The editor SHALL let the owner set a name and start each block from one of the templates (see Block templates). Each line SHALL pick an exercise from the catalog (searchable and grouped by category, archived exercises excluded) and MAY carry an EACH REP modifier (a rep description: a positive amount in m, cal or s) and a LOAD modifier (free text). Adding EACH REP SHALL set the line's empty reps to 1. The workout SHALL have one block or more (see Several blocks).

#### Scenario: Picking an exercise
- **WHEN** the owner adds a line and searches "pull"
- **THEN** catalog exercises containing "PULL" are offered, grouped by category

#### Scenario: A rep description defaults the reps to 1
- **WHEN** the owner adds a ROW line with no reps and adds EACH REP of 500 m
- **THEN** its reps are set to 1

#### Scenario: Line with description and load
- **WHEN** a line is set to ROW, 1 rep, EACH REP 500 m
- **THEN** the line is saved with that description and no load

### Requirement: For Time content
A FOR TIME workout SHALL be a number of rounds (1 or more) and an ordered list of exercises shared by every round, with reps set per exercise and per round. A "same reps every round" option SHALL keep each exercise's reps equal across rounds. A one-round FOR TIME SHALL be a Chipper. A FOR TIME MAY have a TIME CAP modifier in whole minutes; without it, or left empty, it has none, and when set it SHALL be 1 or more for SAVE to be accepted. DUPLICATE SHALL keep the source's cap.

#### Scenario: A 21-15-9 For Time
- **WHEN** the owner creates a 3-round FOR TIME of THRUSTERS and PULL-UPS at 21, 15 and 9 reps per round
- **THEN** judging it runs THRUSTERS 21, PULL-UPS 21, THRUSTERS 15, PULL-UPS 15, THRUSTERS 9, PULL-UPS 9

#### Scenario: Same reps every round
- **WHEN** "same reps every round" is on, there are 5 rounds and BURPEES is set to 10
- **THEN** BURPEES has 10 reps in each of the 5 rounds

#### Scenario: One round is a Chipper
- **WHEN** the owner creates a 1-round FOR TIME of 4 exercises
- **THEN** it is judged station by station, like FILTHY FIFTY

#### Scenario: Setting a time cap
- **WHEN** the owner adds TIME CAP, sets it to 10 and saves
- **THEN** the workout is saved with a 10 min cap

#### Scenario: Invalid time cap
- **WHEN** the owner enters 0 in TIME CAP and taps SAVE
- **THEN** nothing is saved and the cap is flagged

#### Scenario: Duplicating keeps the cap
- **WHEN** the owner duplicates a workout with a 10 min cap
- **THEN** the editor opens with a TIME CAP row set to 10

### Requirement: EMOM progression and stop
Each EMOM line that isn't MAX MAY have a `+/ROUND` modifier, its increment, a whole number of 0 or more; without it, or left empty, the increment is 0. An EMOM MAY have a STOP AT FIRST MISSED INTERVAL modifier, an option that is on while shown. DUPLICATE SHALL keep each line's increment and the option.

#### Scenario: Creating a Death by
- **WHEN** the owner creates an EMOM of 30 minutes with BURPEES 1, adds `+/ROUND` 1 and STOP AT FIRST MISSED INTERVAL, and saves
- **THEN** the saved workout asks for 1, 2, 3, … BURPEES per minute and stops at its first missed minute

#### Scenario: Invalid increment
- **WHEN** the owner sets a line's `+/ROUND` to a non-number and taps SAVE
- **THEN** nothing is saved and that line is flagged

#### Scenario: Duplicating keeps the progression
- **WHEN** the owner duplicates a stopping EMOM with BURPEES 1 (+1)
- **THEN** the copy opens with a `+/ROUND` row of 1 on BURPEES and a STOP AT FIRST MISSED INTERVAL row

### Requirement: Rest fields
A ROUNDS part of 2 rounds or more MAY have a REST BETWEEN ROUNDS modifier, in seconds, and an EMOM a WORK modifier, the work time per interval in seconds. Without them, or left empty, there is no rest. When set, REST BETWEEN ROUNDS SHALL be a whole number from 1 to 600 on a part of 2 rounds or more, and WORK a whole number from 1 to less than EVERY, for SAVE to be accepted. DUPLICATE SHALL keep both.

#### Scenario: Creating a rested For Time
- **WHEN** the owner creates a 5-round FOR TIME, adds REST BETWEEN ROUNDS 60, and saves
- **THEN** the saved workout rests 60 seconds between rounds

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

#### Scenario: Duplicating keeps the rest
- **WHEN** the owner duplicates a Tabata
- **THEN** the editor opens with a WORK row set to 20

### Requirement: Several blocks
"+ BLOCK" SHALL add a new block after the last, and each block but the only one SHALL have a remove action. Each block SHALL have its own format and parameters. Each block but the last SHALL offer a REST AFTER modifier, a whole number of seconds from 1 to 600. With several blocks, a SCORES marker SHALL choose the scoring block, the first by default. With one block, the editor SHALL show no block header. DUPLICATE SHALL keep every block.

#### Scenario: Buy-in and AMRAP
- **WHEN** the owner sets block 1 to a 1-round FOR TIME of BURPEES 20, adds a block, sets it to a 12-minute AMRAP, marks it SCORES and saves
- **THEN** the saved workout has the two blocks and block 2 scores

#### Scenario: Removing a block
- **WHEN** the owner removes block 2 of three
- **THEN** block 3 becomes block 2, and the SCORES marker stays on the block it was on, or moves to block 1 if it was on the removed one

#### Scenario: Removing the last block drops the rest before it
- **WHEN** block 1 of two has REST AFTER 120 and the owner removes block 2
- **THEN** block 1 shows no REST AFTER row

#### Scenario: Invalid block
- **WHEN** block 2 has no exercise and the owner taps SAVE
- **THEN** nothing is saved and block 2 is flagged

#### Scenario: Duplicating keeps the blocks
- **WHEN** the owner duplicates a workout of three blocks with a rest after block 1
- **THEN** the editor opens with the three blocks, a REST AFTER row on block 1 and the same scoring block

### Requirement: Parts of a FOR TIME or AMRAP block
A FOR TIME or AMRAP block SHALL be a time setting plus an ordered list of parts. Each part SHALL be ROUNDS, edited like a For Time's content (rounds, same reps every round, a REST BETWEEN ROUNDS modifier, lines with reps per round), or AMRAP, an ordered list of lines with fixed reps. "+ PART" SHALL add a 1-round part at the end, before the AMRAP part when there is one. Each part but the only one SHALL have a remove action. With one part, the block SHALL show no part header.

#### Scenario: Adding a cash-out before the AMRAP
- **WHEN** a block has a 1-round part and an AMRAP part and the owner taps "+ PART"
- **THEN** the new 1-round part is placed between them

#### Scenario: Removing a part
- **WHEN** the owner removes the second of three parts
- **THEN** the block keeps the first and third parts, in that order

#### Scenario: One part looks as before
- **WHEN** a block holds a single ROUNDS part
- **THEN** the editor shows its rounds, "same reps every round" and lines with no part header, and its modifiers with the block's

### Requirement: Time setting of a block of parts
A block whose parts are all ROUNDS MAY have a TIME CAP modifier, as a FOR TIME does. A block whose last part is AMRAP SHALL always show a required DURATION in whole minutes of 1 or more, as a parameter, and SHALL NOT offer TIME CAP. SAVE SHALL be refused, with the problem shown, when an AMRAP part is not the block's last part, when a block ending in AMRAP has no valid duration, or when a part has no line.

#### Scenario: Buy-in and AMRAP without minutes
- **WHEN** a block of a 1-round part and an AMRAP part has no minutes and the owner taps SAVE
- **THEN** nothing is saved and the minutes are flagged

#### Scenario: AMRAP part not last
- **WHEN** the owner turns the first of two parts into AMRAP and taps SAVE
- **THEN** nothing is saved and that part is flagged

#### Scenario: A cap becomes the duration
- **WHEN** a block of ROUNDS parts has TIME CAP 12 and the owner turns its last part into AMRAP
- **THEN** the block shows DURATION 12 as a parameter and no TIME CAP row

#### Scenario: Saving example 1
- **WHEN** the owner adds TIME CAP 12 and parts 15 RING MUSCLE-UPS, 5 rounds of 1 LEGLESS ROPE CLIMBS + 3 FRONT SQUATS, and 15 RING MUSCLE-UPS, and taps SAVE
- **THEN** the workout is saved and judged as one block of three parts under a 12-minute cap

### Requirement: MAX lines in the editor
The last line of each EMOM interval SHALL offer a MAX modifier. A MAX line SHALL hide its reps and `+/ROUND` and keep its exercise, EACH REP and LOAD. Adding an exercise to an interval that ends in a MAX line SHALL place it before the MAX line. Removing an interval's other lines SHALL leave its MAX line as its only exercise. Saving SHALL accept an interval of only a MAX line. DUPLICATE SHALL keep every MAX line.

#### Scenario: Marking MAX
- **WHEN** the owner adds MAX to POWER SNATCHES, last in minute 1 after BURPEES 8, and saves
- **THEN** the saved workout's minute 1 is BURPEES 8 then POWER SNATCHES MAX

#### Scenario: Adding before the MAX line
- **WHEN** an interval is BURPEES 8 then POWER SNATCHES MAX and the owner adds an exercise to it
- **THEN** the new line sits between BURPEES and POWER SNATCHES

#### Scenario: Removing MAX
- **WHEN** the owner removes the MAX row of POWER SNATCHES
- **THEN** the line shows empty reps and can take `+/ROUND` again

#### Scenario: Duplicating keeps MAX
- **WHEN** the owner duplicates a workout with a POWER SNATCHES MAX line
- **THEN** the copy opens with a MAX row on POWER SNATCHES and no reps
