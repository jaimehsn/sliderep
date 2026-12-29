# judging Specification

## Purpose

Lets a judge count an athlete's reps live during a WOD with simple gestures, marking each one as valid or no-rep, while the clock and the workout's progress run until the WOD finishes or is aborted.

## Requirements

### Requirement: Pre-start summary
Before judging starts, the system SHALL show the workout's mode, name, duration (when it has one), who is being judged or judging, and the list of exercises with their reps, rep description and load. For a workout of several blocks, the list SHALL be grouped by block, each with its mode and duration line, with the rest between blocks. A START action begins the countdown and a ✕ action leaves without judging.

#### Scenario: Summary for FRAN
- **WHEN** the owner reaches the start of a FRAN session
- **THEN** the summary shows THRUSTERS "21 · 15 · 9" and PULL-UPS "21 · 15 · 9" and a START button

#### Scenario: Summary with load
- **WHEN** the owner reaches the start of an own workout whose THRUSTERS line has load "95/65 lb"
- **THEN** the summary shows "95/65 lb" on the THRUSTERS line

#### Scenario: Leaving before starting
- **WHEN** the owner taps ✕ on the pre-start summary
- **THEN** the session is left without anything being recorded

#### Scenario: Summary of several blocks
- **WHEN** the owner reaches the start of a buy-in, 12-min AMRAP and cash-out workout
- **THEN** the summary lists BLOCK 1 FOR TIME, BLOCK 2 12-MIN AMRAP "12 min" and BLOCK 3 FOR TIME, each with its exercises

### Requirement: Start countdown
After START, the system SHALL count down from 10 to 0 with a sound cue on every second and a distinct cue at GO, then start judging and the session clock.

#### Scenario: Countdown completes
- **WHEN** the countdown reaches 0
- **THEN** "GO!" is shown, and judging begins about half a second later with the session clock at 0

### Requirement: Rep input gestures
During judging, a swipe right or a quick tap on the swipe band SHALL count a valid rep, and a swipe left SHALL count a no-rep. Only the swipe band SHALL accept rep input.

#### Scenario: Swipe right
- **WHEN** the judge swipes right more than the minimum distance within the time limit
- **THEN** one valid rep is counted

#### Scenario: Tap
- **WHEN** the judge taps the swipe band briefly without moving
- **THEN** one valid rep is counted

#### Scenario: Swipe left
- **WHEN** the judge swipes left more than the minimum distance within the time limit
- **THEN** one no-rep is recorded and the count does not change

#### Scenario: Gesture too slow or too short
- **WHEN** a swipe is shorter than the minimum distance or takes longer than the time limit
- **THEN** nothing is counted

### Requirement: Every input is recorded as a timestamped event
Each valid rep and each no-rep SHALL be recorded as an event with its time in milliseconds since judging started. Events SHALL be recorded even when they do not change the live count. Gestures during a rest SHALL NOT be recorded.

#### Scenario: No-rep is recorded
- **WHEN** the judge swipes left 75 seconds into the session
- **THEN** a no-rep event with time ≈ 75000 ms is added to the session's events

#### Scenario: Gesture during a rest
- **WHEN** the judge swipes right during a rest
- **THEN** no event is recorded, the count is unchanged and there is no haptic feedback

### Requirement: Live feedback
The system SHALL show the current exercise, the current rep count, the reps left and the target. After a no-rep, the exercise name, count and side rails SHALL switch to the accent color until the next valid rep. Each rep and no-rep SHALL give distinct haptic feedback.

#### Scenario: No-rep highlight clears
- **WHEN** a valid rep is counted after a no-rep
- **THEN** the accent highlight returns to normal

### Requirement: Timer per format
The header SHALL show elapsed time for For Time and Chipper, time remaining for AMRAP, and time left in the current interval for EMOM, labelled "min left" with 60-second intervals and "interval left" otherwise. A capped For Time or Chipper SHALL keep showing elapsed time, labelled with its cap. An EMOM with a work time SHALL show the time left in the current work, labelled "work left", or in the current rest, labelled "rest left".

#### Scenario: AMRAP countdown
- **WHEN** CINDY has been running for 2 minutes
- **THEN** the timer shows 10:00 labelled "remaining"

#### Scenario: EMOM minute timer
- **WHEN** EVERY MINUTE has been running for 75 seconds
- **THEN** the timer shows 00:45 labelled "min left"

#### Scenario: Capped For Time timer
- **WHEN** a For Time with a 12 min cap has been running for 7:42
- **THEN** the timer shows 07:42 labelled "elapsed · cap 12:00"

#### Scenario: Interval timer
- **WHEN** an EMOM with 90-second intervals has been running for 100 seconds
- **THEN** the timer shows 01:20 labelled "interval left"

#### Scenario: Tabata timer
- **WHEN** a Tabata of 30-second intervals with 20 s of work has been running for 52 seconds
- **THEN** the timer shows 00:08 labelled "rest left"

### Requirement: Automatic finish
Judging SHALL finish without any confirmation when the workout is complete: For Time and Chipper on the last valid rep, or at their cap when it comes first, even during a rest; AMRAP when its duration reaches 0; EMOM when its last interval ends or, when it stops, at its first missed interval's end, or its work's end with a work time. With several blocks, this applies to the last block. On finish the clock SHALL stop, gestures SHALL be ignored and the result SHALL be shown.

#### Scenario: AMRAP time runs out
- **WHEN** CINDY's 12 minutes elapse
- **THEN** an end sound plays, judging finishes keeping the partial round's reps, and the result is shown

#### Scenario: EMOM minute change cue
- **WHEN** an EMOM minute (other than the last) ends
- **THEN** a minute sound plays and the count resets to 0 for the new interval

#### Scenario: Time cap reached
- **WHEN** a capped For Time's session clock reaches its cap with reps still to do
- **THEN** an end sound plays, judging finishes keeping the unfinished position's reps, and the result is shown

#### Scenario: Finished before the cap
- **WHEN** a capped For Time's last valid rep comes before its cap
- **THEN** judging finishes on that rep without an end sound, as an uncapped For Time does

#### Scenario: Missed interval in a stopping EMOM
- **WHEN** a minute of a stopping EMOM ends with its exercise short of its target
- **THEN** an end sound plays instead of the minute sound, judging finishes keeping that minute's reps, and the result is shown

#### Scenario: Cap reached during a rest
- **WHEN** a capped For Time with rest between rounds reaches its cap during a rest
- **THEN** an end sound plays and judging finishes

#### Scenario: A block that isn't the last
- **WHEN** the first of two blocks, a 12-min AMRAP, reaches 0
- **THEN** the minute sound plays instead of the end sound, and judging goes on with the second block

### Requirement: Abort in progress
While judging is in progress, tapping the timer or pressing the hardware back button SHALL ask "Abort session?" with "Data will be lost." Confirming SHALL leave the session without saving anything; cancelling SHALL continue judging.

#### Scenario: Abort confirmed
- **WHEN** the judge taps the timer and confirms Abort
- **THEN** the session is discarded and the owner returns to the workout's Library detail

#### Scenario: Abort cancelled
- **WHEN** the judge presses hardware back and chooses Cancel
- **THEN** judging continues with the clock and count unchanged

### Requirement: No pause, reset or undo
The system SHALL NOT offer pausing the clock, resetting the session or undoing an input during judging.

#### Scenario: Timer tap does not pause
- **WHEN** the judge taps the timer
- **THEN** the abort confirmation is shown and the clock keeps running

### Requirement: Live progress follows the session clock
While judging, the current interval, the automatic finish, the timer and the live count SHALL be derived from the same session clock that stamps each recorded event, so that the live screen and the result always place an event in the same interval.

#### Scenario: Rep just after an EMOM minute boundary
- **WHEN** a valid rep is recorded 60.2 seconds into EVERY MINUTE
- **THEN** it is counted live in minute 2, and the result also counts it in minute 2

#### Scenario: AMRAP ends exactly at its duration
- **WHEN** CINDY's session clock reaches 12:00
- **THEN** judging finishes at that moment, and no gesture after it is recorded

#### Scenario: Live state matches the result
- **WHEN** a session finishes
- **THEN** the interval, round and count shown on its last live screen are the ones its result derives from the recorded events

### Requirement: Rest during judging
During a rest, the exercise name SHALL read REST with the rest's time left, and the count SHALL show the next exercise's 0 and target. A cue SHALL play when a rest starts and when work resumes, using the interval sound, and only once when both happen together. For a For Time or an AMRAP, the progress indicator SHALL already show the next round during its rest.

#### Scenario: For Time rest
- **WHEN** round 1 of a For Time with 60 s of rest ends at 1:10, and the clock reaches 1:30
- **THEN** a cue played at 1:10, the exercise name reads REST 00:40, and the header shows round 2

#### Scenario: Work resumes
- **WHEN** that rest ends at 2:10
- **THEN** a cue plays and round 2's first exercise is shown with a count of 0

#### Scenario: AMRAP rest
- **WHEN** round 1 of a 12-min AMRAP with 30 s of rest ends at 1:10, and the clock reaches 1:20
- **THEN** a cue played at 1:10, the exercise name reads REST 00:20, the countdown keeps running, and a swipe does nothing

#### Scenario: AMRAP ends during a rest
- **WHEN** an AMRAP's time ends during a rest
- **THEN** the end cue plays and judging finishes

### Requirement: Judging several blocks
While judging a workout of several blocks, the screen SHALL show "BLOCK n/N" for the current block, and the header, exercise and count SHALL be the current block's. A block change SHALL play the minute sound. A rest after a block SHALL behave like any rest: REST with its time left, gestures ignored and a cue at its start and end.

#### Scenario: Moving to the next block
- **WHEN** the buy-in's last valid rep is counted
- **THEN** the minute sound plays, the screen shows BLOCK 2/3, and the AMRAP's first exercise with its countdown

#### Scenario: Rest after a block
- **WHEN** an 8-min AMRAP with 120 s of rest after it reaches 0, and the clock reaches 8:30
- **THEN** the exercise name reads REST 01:30, and a swipe does nothing

### Requirement: Screen stays on during the run
From the moment the pre-start summary appears until the run is left, the system SHALL keep the screen from turning off by the system's screen timeout, with or without touches. Once the run is left, the screen SHALL follow the system timeout again. The user SHALL still be able to turn the screen off with the power button.

#### Scenario: Long stretch without touches while judging
- **WHEN** the judge touches nothing during a 600-second rest, on a phone with a 30-second screen timeout
- **THEN** the screen stays on for the whole rest

#### Scenario: Waiting on the pre-start summary
- **WHEN** the pre-start summary stays open without touches for longer than the screen timeout
- **THEN** the screen stays on

#### Scenario: Result screen after finishing
- **WHEN** judging finishes and the result screen is left open without touches for longer than the screen timeout
- **THEN** the screen turns off by the system timeout

#### Scenario: Leaving before starting
- **WHEN** the owner taps ✕ on the pre-start summary and the next screen is left open without touches for longer than the screen timeout
- **THEN** the screen turns off by the system timeout

#### Scenario: Aborting
- **WHEN** the judge confirms "Abort session?" and the next screen is left open without touches for longer than the screen timeout
- **THEN** the screen turns off by the system timeout

### Requirement: Judging a block of several parts
While a block of several parts is judged, the screen SHALL show "PART n/N" for the current part above the exercise name, joined to the block label as "BLOCK n/N · PART n/N" on a workout of several blocks. The header's progress SHALL be the current part's. Moving to the next part SHALL play no cue, like a new round.

#### Scenario: Moving from the buy-in to the rounds
- **WHEN** the 15th ring muscle-up of example 1's buy-in is counted
- **THEN** the screen shows PART 2/3, LEGLESS ROPE CLIMBS, and the header reads round 1 of 5, with no sound

#### Scenario: One part shows no part label
- **WHEN** a block of a single part is judged
- **THEN** no part label is shown and the screen is as before

### Requirement: Timer of a block of several parts
A block of several parts whose parts are all rounds SHALL show elapsed time, labelled with its cap when it has one. A block ending in an AMRAP part SHALL show the time remaining of the whole block, from its start and in every part.

#### Scenario: Remaining time during a buy-in
- **WHEN** a 12-minute block of 50 ROW then an AMRAP part is judged and the clock reads 3:00 during the row
- **THEN** the timer shows 09:00 remaining and the screen shows PART 1/2

#### Scenario: Elapsed time with a cap
- **WHEN** example 1 is judged
- **THEN** the timer shows elapsed time labelled with its 12:00 cap

### Requirement: Pre-start summary of a block of several parts
The pre-start summary SHALL list a block of several parts grouped by part, each under "PART n" followed by its kind: the round count for a part of several rounds ("5 ROUNDS", with " · <seconds> s REST" when it rests), "AMRAP" for an AMRAP part, nothing more for a 1-round part.

#### Scenario: Summary of example 1
- **WHEN** example 1 is about to be judged
- **THEN** the summary lists PART 1 with RING MUSCLE-UPS 15, PART 2 · 5 ROUNDS with LEGLESS ROPE CLIMBS 1 and FRONT SQUATS 3, and PART 3 with RING MUSCLE-UPS 15

### Requirement: Judging a MAX line
While a MAX line is current, the judging screen SHALL show its exercise and its count, and "MAX" in place of the reps left and the target. The count SHALL keep growing with each valid rep. On a MAX line with a segment, the count SHALL be its total in its unit, growing by the segment's amount, and the unit SHALL replace "MAX". The other exercises of the interval SHALL be shown as in any EMOM.

#### Scenario: Counting MAX reps
- **WHEN** POWER SNATCHES MAX becomes current and the judge records 3 valid reps
- **THEN** the screen shows POWER SNATCHES, the count 3 and MAX, with no reps left or target

#### Scenario: Buy-in before the MAX line
- **WHEN** BURPEES 8 is current before POWER SNATCHES MAX
- **THEN** the screen shows the reps left and the target 8 as in any EMOM

#### Scenario: Counting metres
- **WHEN** HANDSTAND WALK MAX, each rep 5 m, becomes current and the judge records 3 valid reps
- **THEN** the screen shows HANDSTAND WALK, the count 15 and "m"

### Requirement: Rest window during judging
During a rest window, the exercise name SHALL read REST with the window's time left, and the count SHALL keep the current exercise's count and target. Gestures SHALL NOT be recorded. The interval cue SHALL play when the window starts and when it ends, once when another rest starts or ends with it. An AMRAP's countdown and a capped timer's label SHALL count the clock's length, rest included.

#### Scenario: Window starts
- **WHEN** a 12-min AMRAP with 60 s of rest at 6:00 is on PUSH-UPS at 4 of 10 and the clock reaches 6:20
- **THEN** a cue played at 6:00, the exercise name reads REST 00:40, the count reads 4 with 6 left, and a swipe does nothing

#### Scenario: Work resumes
- **WHEN** the window ends at 7:00
- **THEN** a cue plays and PUSH-UPS are shown at 4 of 10

#### Scenario: Countdown with a window
- **WHEN** that AMRAP starts
- **THEN** its timer shows 13:00 remaining

#### Scenario: Capped label with a window
- **WHEN** a For Time with a 10 min cap and 60 s of rest at 5:00 is judged
- **THEN** its timer is labelled with cap 11:00
