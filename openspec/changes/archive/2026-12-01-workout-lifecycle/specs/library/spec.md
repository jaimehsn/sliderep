# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
