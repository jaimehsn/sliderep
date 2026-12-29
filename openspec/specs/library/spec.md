# library Specification

## Purpose

Lets the owner browse the available workouts and exercises outside of a session, purely for reference.

## Requirements

### Requirement: Workouts and exercises list
The Library SHALL show a WORKOUTS section listing the built-in workouts followed by the owner's non-archived workouts (mode, name, one-line description, same as workout selection, own ones marked as own) with a NEW action, and an EXERCISES section listing every exercise in the catalog once, grouped under GYMNASTICS, WEIGHTLIFTING and MONOSTRUCTURAL headings in that order, alphabetical within each group. Archived exercises SHALL NOT be listed.

#### Scenario: Deduplicated exercises
- **WHEN** the owner opens the Library
- **THEN** PULL-UPS, BURPEES and KB SWINGS each appear once in EXERCISES, although several workouts use them

#### Scenario: Grouped by category
- **WHEN** the owner opens the Library
- **THEN** EXERCISES shows GYMNASTICS, then WEIGHTLIFTING, then MONOSTRUCTURAL, with PULL-UPS under GYMNASTICS, THRUSTERS under WEIGHTLIFTING and DOUBLE UNDERS under MONOSTRUCTURAL

#### Scenario: Alphabetical within a group
- **WHEN** the owner looks at the MONOSTRUCTURAL group
- **THEN** BIKE comes before ROW, and ROW before RUN

#### Scenario: Full catalog, not only used exercises
- **WHEN** the owner opens the Library
- **THEN** EXERCISES includes ROPE CLIMBS and DEADLIFTS, which no built-in workout uses

#### Scenario: Exercise rows are not interactive
- **WHEN** the owner taps an exercise
- **THEN** nothing happens

### Requirement: Workout detail
Tapping a workout SHALL show its mode, name, duration (when it has one) and its exercises with their reps, rep description and load, the same breakdown as the pre-start summary, grouped by block for a workout of several blocks. It SHALL offer START and DUPLICATE for every workout. An unused own workout SHALL also offer EDIT and DELETE, and a used own workout ARCHIVE. START SHALL continue to role selection for that workout. Opening an unknown workout SHALL return to the Library list.

#### Scenario: CINDY detail
- **WHEN** the owner taps CINDY
- **THEN** the detail shows 12-MIN AMRAP, CINDY, "12 min", and PULL-UPS 5 reps, PUSH-UPS 10 reps, AIR SQUATS 15 reps, with START and DUPLICATE and without EDIT, DELETE or ARCHIVE

#### Scenario: Detail of several blocks
- **WHEN** the owner taps an own workout of two 8-min AMRAPs with 120 s of rest between them
- **THEN** the detail lists BLOCK 1 and BLOCK 2, each "8-MIN AMRAP" and "8 min" with its exercises, with "REST 120 s" between them, and marks the scoring block

#### Scenario: Start from the detail
- **WHEN** the owner taps START on CINDY's detail
- **THEN** role selection for CINDY is shown

#### Scenario: Own workout detail
- **WHEN** the owner taps an own workout no session uses
- **THEN** the detail offers START, EDIT, DELETE and DUPLICATE

#### Scenario: Used own workout detail
- **WHEN** the owner taps an own workout a saved session uses
- **THEN** the detail offers START, DUPLICATE and ARCHIVE

#### Scenario: Back from judging it
- **WHEN** the owner judges an unused own workout from its detail, saves the session and returns to the detail
- **THEN** the detail offers ARCHIVE instead of EDIT and DELETE, and shows its previous results

### Requirement: Previous results of a used workout
The detail of a used workout, built-in or own, SHALL show a line "PREVIOUS RESULTS · N" above START, N being the owner's own sessions with that workout. The line SHALL open and close a panel and SHALL start closed. The panel SHALL list own sessions newest first, each with its local date and time and unadjusted score, opening its History detail when tapped. Foreign sessions SHALL show as one line "Judged for others · M", not tappable. An unused workout SHALL show no line.

#### Scenario: Collapsed on opening
- **WHEN** the owner opens the detail of FRAN, which they have done 3 times
- **THEN** a line "PREVIOUS RESULTS · 3" is shown above START, and no result rows are shown

#### Scenario: Opening the panel
- **WHEN** the owner taps the line
- **THEN** the 3 sessions are listed newest first, each with its date, time and score, and tapping the line again hides them

#### Scenario: Opening a result
- **WHEN** the owner taps a row of the panel
- **THEN** that session's History detail is shown

#### Scenario: Many results
- **WHEN** a workout has more own sessions than the panel's height shows
- **THEN** the panel keeps its height, and scrolling it reaches the oldest session

#### Scenario: Only foreign sessions
- **WHEN** the owner has only judged other athletes with a workout, twice
- **THEN** the line reads "PREVIOUS RESULTS · 0", and the open panel shows only "Judged for others · 2"

#### Scenario: Unused workout
- **WHEN** the owner opens the detail of a workout no session uses
- **THEN** no previous-results line is shown

### Requirement: Library list stays current
The Library list SHALL reflect workouts created or archived elsewhere as soon as it is shown again.

#### Scenario: Back from creating a workout
- **WHEN** the owner creates a workout and returns to the Library list
- **THEN** the new workout is listed, marked as own

### Requirement: Summarized reps
The exercise breakdown SHALL show a FOR TIME of more than one round where every round has the same reps as "<N> ROUNDS FOR TIME", with each exercise's reps once. A line of 1 rep with a rep description SHALL show the description in place of the reps. An EMOM interval of several exercises SHALL be shown as one row, its exercise names and its reps each joined by " + ". An EMOM line with an increment SHALL show it after its reps as "(+<increment>)".

#### Scenario: Same reps every round
- **WHEN** an own FOR TIME has 5 rounds of BURPEES 10 and AIR SQUATS 15
- **THEN** the detail shows 5 ROUNDS FOR TIME, BURPEES "10 reps" and AIR SQUATS "15 reps"

#### Scenario: Line with load and description
- **WHEN** an own workout has a line ROW 1 rep with description 500 m and a line THRUSTERS 21 with load "95/65 lb"
- **THEN** the detail shows "500 m" in place of the reps on the ROW line, and "95/65 lb" on the THRUSTERS line

#### Scenario: Multi-exercise EMOM interval
- **WHEN** an own EMOM has minute 1 of 5 PULL-UPS + 10 PUSH-UPS and minute 2 of 15 AIR SQUATS
- **THEN** the detail shows "PULL-UPS + PUSH-UPS" with "5 + 10 / min" and "AIR SQUATS" with "15 / min"

#### Scenario: Progressive EMOM line
- **WHEN** an own EMOM's only interval is BURPEES 1 with increment 1
- **THEN** the detail shows BURPEES with "1 (+1) / min"

### Requirement: Breakdown of a block of several parts
The workout detail SHALL show a block of several parts grouped by part, as the pre-start summary does: each part under "PART n" with its kind, its exercises summarized like a For Time's or an AMRAP's, and the block's duration line once.

#### Scenario: Detail of a buy-in and AMRAP
- **WHEN** the owner opens a 12-minute block of 50 ROW then an AMRAP part of PULL-UPS, PUSH-UPS and AIR SQUATS
- **THEN** the detail shows 12-MIN AMRAP, "12 min", PART 1 with ROW 50, and PART 2 · AMRAP with the three exercises and their reps

### Requirement: Summarized MAX line
The exercise breakdown SHALL show a MAX line's reps as "MAX", in the same place as any line's reps, joined with the interval's other reps by " + ". A MAX line's rep description and load SHALL show as a note, as on any line.

#### Scenario: Buy-in and MAX interval
- **WHEN** an own EMOM of every 3:00 has one interval of ROW 1 rep (200 m), BURPEES 8 and POWER SNATCHES MAX with load "60/40 kg"
- **THEN** the detail shows "ROW + BURPEES + POWER SNATCHES" with "200 m + 8 + MAX / interval" and the note "60/40 kg"

### Requirement: Scoring blocks in the breakdown
The breakdown of a workout of several blocks, in the Library detail and the pre-start summary, SHALL show SCORES on each block that scores, and on no other.

#### Scenario: Two scoring AMRAPs
- **WHEN** the owner opens a workout of a For Time buy-in and two scoring AMRAPs
- **THEN** BLOCK 2 and BLOCK 3 show SCORES and BLOCK 1 doesn't
