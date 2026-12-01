# workout-editor Specification

## Purpose

Lets the owner create their own workouts, starting empty or from a copy of an existing one, in the formats the engine runs, edit or delete their own ones until they are first used, and archive the used ones they no longer want, so that no saved result ever changes.

## Requirements

### Requirement: Creating a workout needs a profile
Creating or duplicating a workout SHALL require a local profile. Without one, the NEW and DUPLICATE actions SHALL lead to profile creation with a message explaining that workouts need a profile, and no editor SHALL open.

#### Scenario: NEW without a profile
- **WHEN** the owner, with no profile, taps NEW in the Library
- **THEN** profile creation is shown with an explanation, and no workout editor opens

### Requirement: Workout editor
The editor SHALL let the owner set a name and start each block from one of the templates (see Block templates). Each line SHALL pick an exercise from the catalog (searchable and grouped by category, archived exercises excluded) and MAY carry a rep description (a positive amount in m, cal or s) and a free-text load. Adding a rep description SHALL set the line's empty reps to 1. The workout SHALL have one block or more (see Several blocks).

#### Scenario: Picking an exercise
- **WHEN** the owner adds a line and searches "pull"
- **THEN** catalog exercises containing "PULL" are offered, grouped by category

#### Scenario: A rep description defaults the reps to 1
- **WHEN** the owner adds a ROW line with no reps and gives it a rep description of 500 m
- **THEN** its reps are set to 1

#### Scenario: Line with description and load
- **WHEN** a line is set to ROW, 1 rep, description 500 m
- **THEN** the line is saved with that description and no load

### Requirement: For Time content
A FOR TIME workout SHALL be a number of rounds (1 or more) and an ordered list of exercises shared by every round, with reps set per exercise and per round. A "same reps every round" option SHALL keep each exercise's reps equal across rounds. A one-round FOR TIME SHALL be a Chipper. A FOR TIME MAY have a time cap in whole minutes; left empty, it has none, and when set it SHALL be 1 or more for SAVE to be accepted. DUPLICATE SHALL keep the source's cap.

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
- **WHEN** the owner sets TIME CAP (MIN) to 10 and saves
- **THEN** the workout is saved with a 10 min cap

#### Scenario: Invalid time cap
- **WHEN** the owner enters 0 in TIME CAP (MIN) and taps SAVE
- **THEN** nothing is saved and the cap is flagged

#### Scenario: Duplicating keeps the cap
- **WHEN** the owner duplicates a workout with a 10 min cap
- **THEN** the editor opens with TIME CAP (MIN) set to 10

### Requirement: AMRAP content
An AMRAP workout SHALL be an ordered list of exercises with fixed reps, repeated until its duration, which SHALL be a whole number of minutes.

#### Scenario: A CINDY-like AMRAP
- **WHEN** the owner creates a 20-minute AMRAP of 5 PULL-UPS, 10 PUSH-UPS and 15 AIR SQUATS
- **THEN** it is listed as 20-MIN AMRAP and judged like CINDY for 20 minutes

### Requirement: EMOM content
An EMOM workout SHALL be an ordered sequence of intervals, each with one or more exercises and their reps, repeated in order for a total number of intervals. The total SHALL NOT need to be a multiple of the sequence length. The interval length SHALL be set in whole seconds (EVERY), from 10 to 600 and 60 by default, and the total as a number of intervals (INTERVALS), with the total time shown. DUPLICATE SHALL keep the source's interval length and exercises per interval.

#### Scenario: Alternating EMOM
- **WHEN** the owner creates a 12-minute EMOM of minute 1 BURPEES 10 and minute 2 KB SWINGS 15
- **THEN** minutes 1, 3, … 11 are BURPEES and minutes 2, 4, … 12 are KB SWINGS

#### Scenario: Total not a multiple of the sequence
- **WHEN** an EMOM has a 3-minute sequence and 10 minutes in total
- **THEN** minute 10 uses the sequence's first exercise

#### Scenario: 90-second intervals
- **WHEN** the owner sets EVERY to 90 and INTERVALS to 10
- **THEN** the editor shows a total of 15:00, and the saved workout runs 10 intervals of 90 seconds

#### Scenario: Interval out of range
- **WHEN** the owner sets EVERY to 5 and taps SAVE
- **THEN** nothing is saved and the interval is flagged

#### Scenario: Several exercises in a minute
- **WHEN** the owner adds PUSH-UPS 10 to minute 1 after PULL-UPS 5, and saves
- **THEN** the saved workout's minute 1 is 5 PULL-UPS then 10 PUSH-UPS

#### Scenario: Removing an interval's only exercise
- **WHEN** the owner removes the only exercise of minute 2
- **THEN** minute 2 is removed from the sequence and the later minutes move up

### Requirement: Saving validates the workout
SAVE SHALL be refused, with the problem shown, unless the workout has a non-empty name, at least one line, an exercise on every line, and every reps, rounds, minutes and rep-description amount at 1 or more. Names SHALL NOT need to be unique.

#### Scenario: Missing name
- **WHEN** the owner taps SAVE with an empty name
- **THEN** nothing is saved and the name is flagged as required

#### Scenario: Repeated name
- **WHEN** the owner saves a workout named FRAN
- **THEN** it is saved, and both FRAN workouts are listed

### Requirement: Saving a new workout
SAVE in the editor opened with NEW or DUPLICATE SHALL create a new workout owned by the current profile and SHALL NOT change any existing workout. After saving, the new workout's Library detail SHALL be shown.

#### Scenario: Saving opens its detail
- **WHEN** the owner saves a new workout
- **THEN** its Library detail is shown, and it appears in the Library and in workout selection

### Requirement: Used workouts are immutable
A workout SHALL be used once any saved session on the device refers to it, own or foreign. A used workout SHALL NOT be edited or deleted. A workout SHALL become unused again when its last saved session is deleted.

#### Scenario: Used by an own session
- **WHEN** the owner has been judged once with an own workout
- **THEN** its detail offers no EDIT and no DELETE

#### Scenario: Used only by a foreign session
- **WHEN** the owner has only judged another athlete with an own workout
- **THEN** its detail offers no EDIT and no DELETE

#### Scenario: Unused again
- **WHEN** the owner deletes in History the only session of an own workout
- **THEN** that workout's detail offers EDIT and DELETE again

### Requirement: Editing an unused workout
An unused own workout's detail SHALL offer EDIT, which SHALL open the editor prefilled with that workout's name and content, without " COPY". SAVE SHALL validate as for a new workout and SHALL update that workout in place, keeping its identity, then show its Library detail with the changes. If the workout became used meanwhile, SAVE SHALL be refused with a message and nothing SHALL change. Leaving the editor without saving SHALL change nothing.

#### Scenario: Fixing a rep count
- **WHEN** the owner edits an unused own workout, changes 21 reps to 15 and saves
- **THEN** its detail shows 15 reps, and the Library still lists it once

#### Scenario: Leaving without saving
- **WHEN** the owner opens EDIT and closes the editor with ✕
- **THEN** the workout is unchanged

#### Scenario: Built-in workouts can't be edited
- **WHEN** the owner views FRAN's detail
- **THEN** no EDIT is offered

### Requirement: Deleting an unused workout
An unused own workout's detail SHALL offer DELETE, which SHALL ask "Delete workout?" with "This cannot be undone." Confirming SHALL remove the workout for good and show the Library list. If the workout became used meanwhile, the deletion SHALL be refused and nothing SHALL change.

#### Scenario: Delete confirmed
- **WHEN** the owner deletes an unused own workout and confirms
- **THEN** the Library list is shown without it

#### Scenario: Delete cancelled
- **WHEN** the owner cancels the confirmation
- **THEN** the workout stays listed and its detail stays shown

### Requirement: Duplicating a workout
DUPLICATE SHALL open the editor prefilled with the source workout's format and content and its name followed by " COPY". Saving SHALL create a new workout that records the source as its origin and SHALL leave the source unchanged. Leaving the editor without saving SHALL create nothing.

#### Scenario: Duplicating FRAN
- **WHEN** the owner duplicates FRAN, changes its reps to 15-12-9 and saves
- **THEN** a new workout "FRAN COPY" with 15-12-9 exists, and FRAN is unchanged

#### Scenario: Leaving without saving
- **WHEN** the owner duplicates CINDY and closes the editor with ✕
- **THEN** no workout is created

### Requirement: Archiving an own workout
A used own workout's detail SHALL offer ARCHIVE, which SHALL ask for confirmation and then archive it. Built-in workouts, and unused own workouts, which offer DELETE instead, SHALL NOT offer ARCHIVE. After archiving, the Library list SHALL be shown.

#### Scenario: Archiving
- **WHEN** the owner archives an own workout and confirms
- **THEN** it no longer appears in the Library or in workout selection, and sessions saved with it still show it in History

#### Scenario: Archive cancelled
- **WHEN** the owner cancels the confirmation
- **THEN** the workout stays listed

#### Scenario: No archive while unused
- **WHEN** the owner views an own workout no session uses
- **THEN** its detail offers DELETE and no ARCHIVE

### Requirement: EMOM progression and stop
Each EMOM line SHALL have a `+/ROUND` field for its increment, a whole number of 0 or more, 0 by default. An EMOM SHALL have a "STOP AT FIRST MISSED INTERVAL" option, off by default. DUPLICATE SHALL keep each line's increment and the option.

#### Scenario: Creating a Death by
- **WHEN** the owner creates an EMOM of 30 minutes with BURPEES 1, `+/ROUND` 1 and the stop option on, and saves
- **THEN** the saved workout asks for 1, 2, 3, … BURPEES per minute and stops at its first missed minute

#### Scenario: Invalid increment
- **WHEN** the owner sets a line's `+/ROUND` to a non-number and taps SAVE
- **THEN** nothing is saved and that line is flagged

#### Scenario: Duplicating keeps the progression
- **WHEN** the owner duplicates a stopping EMOM with BURPEES 1 (+1)
- **THEN** the copy opens with `+/ROUND` 1 on BURPEES and the stop option on

### Requirement: Rest fields
A FOR TIME SHALL have an optional REST (SEC) field, the rest between rounds, and an EMOM an optional WORK (SEC) field, the work time per interval. Left empty, there is no rest. When set, REST SHALL be a whole number from 1 to 600 on a FOR TIME of 2 rounds or more, and WORK a whole number from 1 to less than EVERY, for SAVE to be accepted. DUPLICATE SHALL keep both.

#### Scenario: Creating a rested For Time
- **WHEN** the owner creates a 5-round FOR TIME with REST (SEC) 60, and saves
- **THEN** the saved workout rests 60 seconds between rounds

#### Scenario: Creating a Tabata
- **WHEN** the owner creates an EMOM with EVERY 30, WORK (SEC) 20 and INTERVALS 8, and saves
- **THEN** the saved workout has 20 seconds of work and 10 of rest in each interval

#### Scenario: Work not shorter than the interval
- **WHEN** the owner sets WORK (SEC) to 30 with EVERY 30 and taps SAVE
- **THEN** nothing is saved and the work time is flagged

#### Scenario: Rest on one round
- **WHEN** the owner sets REST (SEC) on a 1-round FOR TIME and taps SAVE
- **THEN** nothing is saved and the rest is flagged

#### Scenario: Duplicating keeps the rest
- **WHEN** the owner duplicates a Tabata
- **THEN** the editor opens with WORK (SEC) set to 20

### Requirement: Several blocks
"+ BLOCK" SHALL add a new block after the last, and each block but the only one SHALL have a remove action. Each block SHALL have its own format and parameters. Each block but the last SHALL have an optional REST AFTER (SEC), a whole number from 1 to 600. With several blocks, a SCORES marker SHALL choose the scoring block, the first by default. With one block, the editor SHALL look as before. DUPLICATE SHALL keep every block.

#### Scenario: Buy-in and AMRAP
- **WHEN** the owner sets block 1 to a 1-round FOR TIME of BURPEES 20, adds a block, sets it to a 12-minute AMRAP, marks it SCORES and saves
- **THEN** the saved workout has the two blocks and block 2 scores

#### Scenario: Removing a block
- **WHEN** the owner removes block 2 of three
- **THEN** block 3 becomes block 2, and the SCORES marker stays on the block it was on, or moves to block 1 if it was on the removed one

#### Scenario: Invalid block
- **WHEN** block 2 has no exercise and the owner taps SAVE
- **THEN** nothing is saved and block 2 is flagged

#### Scenario: Duplicating keeps the blocks
- **WHEN** the owner duplicates a workout of three blocks with a rest after block 1
- **THEN** the editor opens with the three blocks, the rest and the same scoring block

### Requirement: Workout name limit
A workout's name SHALL have at most 40 characters: the field SHALL NOT accept more, and SAVE SHALL be refused, with the problem shown, for a longer name after trimming. A saved workout whose name is already longer SHALL keep it.

#### Scenario: Typing past the limit
- **WHEN** the owner types a 41st character in the name field
- **THEN** the field keeps the first 40

### Requirement: Duplicate name fits the limit
DUPLICATE SHALL prefill the name as the source's name followed by " COPY", shortening the source's part only as much as needed for the whole name to fit in 40 characters.

#### Scenario: Short name
- **WHEN** the owner duplicates FRAN
- **THEN** the name field shows "FRAN COPY"

#### Scenario: Name at the limit
- **WHEN** the owner duplicates a workout with a 40-character name
- **THEN** the name field shows the name's first 35 characters, without trailing spaces, followed by " COPY"

### Requirement: Reps limit
Reps on a line SHALL be at most 999: the field SHALL NOT accept more than three digits, and SAVE SHALL be refused, with the problem shown, for a higher value. The limit SHALL apply to the line's written reps, not to the reps an EMOM increment reaches over time.

#### Scenario: Duplicating reps over the limit
- **WHEN** a duplicated line has 1000 reps and the owner taps SAVE
- **THEN** nothing is saved and that line is flagged

#### Scenario: Reps at the limit
- **WHEN** a line has 999 reps and the rest of the workout is valid
- **THEN** SAVE creates the workout

#### Scenario: Increment past the limit
- **WHEN** an EMOM line has 900 reps and a +/ROUND of 200
- **THEN** SAVE creates the workout

### Requirement: Block templates
A template SHALL only fill a block's time settings and parts: FOR TIME, one rounds part; AMRAP, one AMRAP part; EMOM, an EMOM; FOR TIME + BUY-IN/CASH-OUT, 1-round, rounds and 1-round parts; BUY-IN + AMRAP, a 1-round then an AMRAP part; EVERY + BUY-IN + MAX, every 180 s × 5 with 120 s of work and one interval of two lines and a MAX line. A new block SHALL start as FOR TIME. A picked template SHALL keep the block's lines in its main part, a MAX line becoming ordinary when it has none.

#### Scenario: Buy-in and cash-out template
- **WHEN** the owner picks FOR TIME + BUY-IN/CASH-OUT on an empty block
- **THEN** the block shows three parts: a 1-round part, a rounds part and a 1-round part, each without lines

#### Scenario: Switching template keeps the lines
- **WHEN** a FOR TIME block has THRUSTERS and PULL-UPS and the owner picks BUY-IN + AMRAP
- **THEN** the AMRAP part holds THRUSTERS and PULL-UPS and the 1-round part before it is empty

#### Scenario: EVERY + BUY-IN + MAX template
- **WHEN** the owner picks EVERY + BUY-IN + MAX on an empty block
- **THEN** the block shows EVERY 180, INTERVALS 5 and WORK 120, and one interval of two empty lines followed by an empty MAX line

#### Scenario: Leaving a MAX template
- **WHEN** a block of ROW, BURPEES and POWER SNATCHES MAX is switched to FOR TIME
- **THEN** its rounds part holds ROW, BURPEES and POWER SNATCHES as ordinary lines with empty reps

### Requirement: Parts of a FOR TIME or AMRAP block
A FOR TIME or AMRAP block SHALL be a time setting plus an ordered list of parts. Each part SHALL be ROUNDS, edited like a For Time's content (rounds, same reps every round, REST (SEC) between its rounds, lines with reps per round), or AMRAP, an ordered list of lines with fixed reps. "+ PART" SHALL add a 1-round part at the end, before the AMRAP part when there is one. Each part but the only one SHALL have a remove action. With one part, the block SHALL look as before.

#### Scenario: Adding a cash-out before the AMRAP
- **WHEN** a block has a 1-round part and an AMRAP part and the owner taps "+ PART"
- **THEN** the new 1-round part is placed between them

#### Scenario: Removing a part
- **WHEN** the owner removes the second of three parts
- **THEN** the block keeps the first and third parts, in that order

#### Scenario: One part looks as before
- **WHEN** a block holds a single ROUNDS part
- **THEN** the editor shows it like the FOR TIME editor shown before this change, with no part header

### Requirement: Time setting of a block of parts
A block whose parts are all ROUNDS SHALL have an optional TIME CAP (MIN), as a FOR TIME does. A block whose last part is AMRAP SHALL have a required duration in whole minutes of 1 or more. SAVE SHALL be refused, with the problem shown, when an AMRAP part is not the block's last part, when a block ending in AMRAP has no valid duration, or when a part has no line.

#### Scenario: Buy-in and AMRAP without minutes
- **WHEN** a block of a 1-round part and an AMRAP part has no minutes and the owner taps SAVE
- **THEN** nothing is saved and the minutes are flagged

#### Scenario: AMRAP part not last
- **WHEN** the owner turns the first of two parts into AMRAP and taps SAVE
- **THEN** nothing is saved and that part is flagged

#### Scenario: Saving example 1
- **WHEN** the owner sets a 12-minute cap and parts 15 RING MUSCLE-UPS, 5 rounds of 1 LEGLESS ROPE CLIMBS + 3 FRONT SQUATS, and 15 RING MUSCLE-UPS, and taps SAVE
- **THEN** the workout is saved and judged as one block of three parts under a 12-minute cap

### Requirement: Duplicating keeps the parts
DUPLICATE SHALL open the editor with every block's time setting and parts as in the source, each part with its rounds, reps, rest and lines, for workouts saved before and after this change.

#### Scenario: Duplicating a block of parts
- **WHEN** the owner duplicates a workout whose block is 50 ROW then a 12-minute AMRAP part
- **THEN** the editor opens with a 12-minute block of those two parts

#### Scenario: Duplicating an older workout
- **WHEN** the owner duplicates FRAN
- **THEN** the editor opens with one ROUNDS part of 3 rounds at 21, 15 and 9 reps, as before

### Requirement: MAX lines in the editor
The last line of each EMOM interval SHALL have a MAX checkbox, off by default. A MAX line SHALL hide its reps and `+/ROUND` fields and keep its exercise, rep description and load. Adding an exercise to an interval that ends in a MAX line SHALL place it before the MAX line. Removing an interval's other lines SHALL leave its MAX line as its only exercise. Saving SHALL accept an interval of only a MAX line. DUPLICATE SHALL keep every MAX line.

#### Scenario: Marking MAX
- **WHEN** the owner checks MAX on POWER SNATCHES, last in minute 1 after BURPEES 8, and saves
- **THEN** the saved workout's minute 1 is BURPEES 8 then POWER SNATCHES MAX

#### Scenario: Adding before the MAX line
- **WHEN** an interval is BURPEES 8 then POWER SNATCHES MAX and the owner adds an exercise to it
- **THEN** the new line sits between BURPEES and POWER SNATCHES

#### Scenario: Duplicating keeps MAX
- **WHEN** the owner duplicates a workout with a POWER SNATCHES MAX line
- **THEN** the copy opens with POWER SNATCHES marked MAX and no reps
