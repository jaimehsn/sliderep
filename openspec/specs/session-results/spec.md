# session-results Specification

## Purpose

Turns a judged session's raw rep and no-rep events into a score and a list of splits, always by replaying the events against the workout's rules, and tells the owner whether and where the session was saved.

## Requirements

### Requirement: Results are derived, never stored
The score and splits SHALL be computed from the workout definition, its format version and the session's raw events every time they are shown. Neither the score nor the splits SHALL be stored. No-rep events SHALL NOT count toward any score or split.

#### Scenario: Same events, same result
- **WHEN** a saved session's result is shown twice
- **THEN** both show the same score and splits, computed from the stored events

#### Scenario: No-reps are ignored
- **WHEN** a session contains 3 no-rep events between valid reps
- **THEN** the score and splits are the same as for the valid reps alone

### Requirement: For Time and Chipper score
For Time and Chipper SHALL be scored as TIME: the session-clock time of the last valid rep, shown as mm:ss. A capped workout that was not finished before its cap SHALL be scored as "CAP · <N> reps", N being every valid rep counted before the cap, including the unfinished position's.

#### Scenario: FRAN time
- **WHEN** FRAN's last valid rep happened at 4:32 on the session clock
- **THEN** the score reads TIME 04:32

#### Scenario: Finished under the cap
- **WHEN** a capped For Time is finished at 8:12, before its 10 min cap
- **THEN** the score reads TIME 08:12

#### Scenario: Time capped
- **WHEN** a 21-15-9 For Time with a 10 min cap reaches 10:00 after both round-1 lines (42 reps) and 9 THRUSTERS of round 2
- **THEN** the score reads CAP · 51 reps, and the last split is "Round 2 — THRUSTERS" at 9/15, partial

### Requirement: AMRAP rounds and reps
AMRAP SHALL be scored as "<completed rounds> + <reps in the unfinished round>". The reps in the unfinished round SHALL be the valid reps of every exercise in that round, not only the exercise in progress. An adjusted result SHALL be scored the same way, with the accepted no-reps counted and surplus events left out.

#### Scenario: CINDY score
- **WHEN** CINDY ends after 14 full rounds and 7 valid reps of the 15th
- **THEN** the score reads 14 + 7

#### Scenario: Unfinished round past its first exercise
- **WHEN** CINDY ends after 6 full rounds plus 5 PULL-UPS and 10 PUSH-UPS of the 7th, with no AIR SQUATS yet
- **THEN** the score reads 6 + 15

#### Scenario: Round just finished
- **WHEN** CINDY ends right after the last AIR SQUAT of its 6th round
- **THEN** the score reads 6 + 0

#### Scenario: Accepted no-rep in the unfinished round
- **WHEN** CINDY ends after 6 full rounds plus 5 PULL-UPS and 4 valid PUSH-UPS of the 7th with 1 no-rep among the PUSH-UPS, and that no-rep is accepted
- **THEN** the adjusted score reads 6 + 10

### Requirement: EMOM score
EMOM SHALL be scored as "<completed intervals>/<total intervals> · <total valid reps> reps". An interval SHALL count as completed when the valid reps of every exercise in it reach that exercise's target. The total SHALL include every valid rep, including reps beyond a target.

#### Scenario: EVERY MINUTE score
- **WHEN** 8 of 10 minutes reached their target and 131 valid reps were counted overall
- **THEN** the score reads 8/10 · 131 reps

#### Scenario: Extra reps count in the total
- **WHEN** 12 reps are counted in a BURPEES minute with target 10
- **THEN** that minute is completed, its split shows 10/10, and only 10 reps add to the total

#### Scenario: Interval with an unfinished exercise
- **WHEN** a minute of 5 PULL-UPS + 10 PUSH-UPS ends after 5 PULL-UPS and 7 PUSH-UPS
- **THEN** that minute is not completed, and its 12 reps add to the total

### Requirement: Splits for rep-driven formats
For For Time, Chipper and AMRAP, the result SHALL list one split per completed exercise position in order, with its label (e.g. "Round 2 — PULL-UPS", "Station 3 — KB SWINGS"), reps/target, cumulative time and lap time since the previous split. An unfinished final position with at least one valid rep SHALL be listed as partial, without times.

#### Scenario: FRAN splits
- **WHEN** FRAN is finished
- **THEN** six splits are listed, from "Round 1 — THRUSTERS" to "Round 3 — PULL-UPS", each with cumulative and lap times

#### Scenario: Partial AMRAP round
- **WHEN** CINDY ends 7 reps into a round's PUSH-UPS
- **THEN** the last split is that round's PUSH-UPS at 7/10, marked partial and without times

### Requirement: Splits for EMOM
EMOM SHALL list one split per exercise of each interval, in order, with the valid reps counted toward that exercise during the interval and its target, marked completed or not: "Minute N — <exercise>" with 60-second intervals, "Interval N — <exercise>" otherwise. EMOM splits SHALL have no times. A rep SHALL belong to the interval in which it was recorded. The score's completed and total counts SHALL be intervals.

#### Scenario: Missed minute
- **WHEN** only 6 valid KB SWINGS reps are counted in minute 2 (target 15)
- **THEN** "Minute 2 — KB SWINGS" shows 6/15 and is not completed

#### Scenario: 90-second interval splits
- **WHEN** an EMOM of 10 intervals of 90 seconds records 15 valid KB SWINGS at 1:35
- **THEN** they count in "Interval 2 — KB SWINGS", and the score reads "<completed>/10 · <reps> reps"

#### Scenario: Splits of a multi-exercise minute
- **WHEN** minute 1 of 5 PULL-UPS + 10 PUSH-UPS ends after 5 PULL-UPS and 7 PUSH-UPS
- **THEN** "Minute 1 — PULL-UPS" shows 5/5 completed and "Minute 1 — PUSH-UPS" shows 7/10 not completed

### Requirement: Saved-state banner
The result SHALL show a banner matching the real save outcome: "Saved in your history" when the owner was the judged athlete and the session was saved, "Saved on this phone — will be delivered to <alias> once sync exists" when another registered athlete was judged and the session was saved, "Saving…" while a save is in progress, "Couldn't save this session" when the save failed, and "Not saved" when the judged athlete was anonymous.

#### Scenario: Judging an identified athlete
- **WHEN** the owner judged an athlete identified by QR
- **THEN** the banner reads "Saved on this phone — will be delivered to <their alias> once sync exists"

#### Scenario: Judging anonymously
- **WHEN** the owner judged without identifying the athlete
- **THEN** the banner reads "Not saved"

#### Scenario: Save in progress
- **WHEN** the result is shown and the session's save has not finished yet
- **THEN** the banner reads "Saving…"

#### Scenario: Save failed
- **WHEN** saving the finished session fails
- **THEN** the banner reads "Couldn't save this session", ADJUST RESULT is not shown, and no retry is offered

#### Scenario: Saved session opened from History
- **WHEN** the owner opens a saved session from History
- **THEN** the banner reads "Saved in your history"

### Requirement: Score of a stopping EMOM
An EMOM that stops at its first missed interval SHALL be scored as "<completed intervals> + <valid reps in the missed interval>", with "+ 0" when no interval was missed. Its splits SHALL list the intervals up to and including the missed one, each with the target that interval asked for.

#### Scenario: Death by score
- **WHEN** a stopping Death by of BURPEES (1, +1) completes minutes 1–12 and ends minute 13 with 9 valid reps
- **THEN** the score reads 12 + 9, and the splits run from "Minute 1 — BURPEES" at 1/1 to "Minute 13 — BURPEES" at 9/13

#### Scenario: Stopping EMOM with no miss
- **WHEN** a stopping EMOM of 10 minutes completes every minute
- **THEN** the score reads 10 + 0

#### Scenario: Progressive targets without the stop
- **WHEN** a non-stopping EMOM alternates BURPEES 3 (+1) and KB SWINGS 10 (+2)
- **THEN** its splits show targets 3, 10, 4, 12, … and its score keeps the "<completed>/<total> · <reps> reps" form

### Requirement: Results with rest
A rested For Time's TIME SHALL include its rests, and the lap of a round's first split SHALL include the rest before it, as SHALL a rested AMRAP's laps. A rested AMRAP SHALL be scored like any AMRAP, a round that never started adding no reps. A rep recorded during a rest SHALL NOT count in any score or split, with or without adjustments. Rests SHALL NOT be adjustable.

#### Scenario: Time with rests
- **WHEN** a 3-round For Time with 60 s of rest finishes its last rep at 6:40, after two rests
- **THEN** the score reads TIME 06:40

#### Scenario: Tabata score
- **WHEN** a Tabata of 8 intervals of AIR SQUATS 8 completes every interval with 70 reps in all
- **THEN** the score reads "8/8 · 70 reps"

#### Scenario: Rested AMRAP ending in a rest
- **WHEN** a 12-min AMRAP with 30 s of rest completes its 9th round at 11:50
- **THEN** the score reads 9 + 0

#### Scenario: Rested AMRAP lap
- **WHEN** round 1 of that AMRAP ends at 1:10 and round 2 at 2:30
- **THEN** the lap of round 2's first split includes its 30 s rest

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

### Requirement: Score of a block of several parts
A block of several parts whose parts are all rounds SHALL be scored like a For Time: TIME of its last valid rep when complete, "CAP · <N> reps" when its cap came first, N being every valid rep of every part. A block ending in an AMRAP part SHALL be scored as "<completed AMRAP rounds> + <reps in the unfinished AMRAP round>" when the AMRAP part was reached, and as "CAP · <N> reps" otherwise, N being every valid rep counted.

#### Scenario: Example 1 finished
- **WHEN** example 1's last cash-out rep is counted at 10:52
- **THEN** the score is TIME 10:52

#### Scenario: AMRAP part reached
- **WHEN** a block of 50 ROW then an AMRAP part of 5 PULL-UPS, 10 PUSH-UPS and 15 AIR SQUATS ends after the row, 6 AMRAP rounds and 5 pull-ups and 2 push-ups
- **THEN** the score is "6 + 7"

#### Scenario: AMRAP part not reached
- **WHEN** that block ends with 38 row reps counted
- **THEN** the score is "CAP · 38 reps"

### Requirement: Splits of a block of several parts
A block of several parts SHALL list its splits as a For Time or AMRAP does, with times on the block's clock, each labelled within its part: "Round k" counted from the part's first round for a part of several rounds or an AMRAP part, "Station k" for a 1-round part. The result screen SHALL show each part's splits under a "PART n" subheading. A block of one part SHALL show its splits as before.

#### Scenario: Splits of example 1
- **WHEN** example 1's result is shown
- **THEN** PART 1 lists "Station 1 — RING MUSCLE-UPS", PART 2 lists "Round 1 — LEGLESS ROPE CLIMBS" to "Round 5 — FRONT SQUATS", and PART 3 lists "Station 1 — RING MUSCLE-UPS", with cumulative times running on from part to part

#### Scenario: AMRAP rounds counted from the part
- **WHEN** a block of 50 ROW then an AMRAP part is shown
- **THEN** the first AMRAP split is labelled "Round 1 — PULL-UPS"

### Requirement: Score of a block with MAX lines
An EMOM block with MAX lines SHALL be scored with one total per unit: "<N> reps" for MAX lines without a segment, and "<N> <unit>" adding up the segments of each unit, in the order units first appear in the interval sequence, joined by " · ". Reps before a MAX line SHALL NOT count. A stopping EMOM SHALL count only the intervals up to the one where it stopped. On several blocks, the marked block SHALL give the score, and a block with MAX lines SHALL show its own in its group title.

#### Scenario: The box's AMRAP
- **WHEN** an EMOM of every 3:00 × 5 with 2:00 of work, each interval ROW 1 rep (200 m), BURPEES 8 then POWER SNATCHES MAX, ends with 11, 10, 9, 0 and 8 POWER SNATCHES reps
- **THEN** the score reads 38 reps

#### Scenario: Different MAX exercises
- **WHEN** an EMOM alternates POWER SNATCHES MAX and WALL BALL MAX intervals, with 20 valid POWER SNATCHES and 30 valid WALL BALL reps in all
- **THEN** the score reads 50 reps

#### Scenario: Stopping EMOM with a MAX line
- **WHEN** a stopping EMOM with BURPEES 8 then POWER SNATCHES MAX counts 12 and 10 POWER SNATCHES reps in intervals 1 and 2, then misses interval 3's BURPEES
- **THEN** the score reads 22 reps, and the splits end at interval 3

#### Scenario: Block that doesn't score
- **WHEN** a workout of two blocks scores its first block, and its second block has MAX lines with 40 reps
- **THEN** the workout's score is the first block's, and the second block's group title shows 40 reps

#### Scenario: Example 3
- **WHEN** an EMOM of 15 minutes rotates STEP-UPS 16, RUN 1 rep (200 m) and HANDSTAND WALK MAX each rep 5 m, and the five HANDSTAND WALK minutes count 12, 10, 9, 11 and 8 valid reps
- **THEN** the score reads 250 m

#### Scenario: Mixed units
- **WHEN** an EMOM alternates HANDSTAND WALK MAX each rep 5 m and POWER SNATCHES MAX, with 12 valid HANDSTAND WALK reps and 38 valid POWER SNATCHES reps in all
- **THEN** the score reads 60 m · 38 reps

#### Scenario: Different segment sizes of one unit
- **WHEN** one MAX line of a block is HANDSTAND WALK each rep 5 m with 4 valid reps, and another is SLED PUSH each rep 10 m with 3 valid reps
- **THEN** the score reads 50 m

### Requirement: Splits of a MAX line
A MAX line SHALL have one split per interval, like any EMOM exercise, showing its valid reps with no target, or its total in its unit when it has a segment, marked completed when the line was reached. An interval with a MAX line SHALL be completed when its MAX line was reached.

#### Scenario: MAX split
- **WHEN** interval 2 of every 3:00 counts 10 POWER SNATCHES reps after its buy-in
- **THEN** "Interval 2 — POWER SNATCHES" shows 10 reps with no target, completed

#### Scenario: MAX not reached
- **WHEN** interval 4 ends after 6 BURPEES of 8
- **THEN** "Interval 4 — BURPEES" shows 6/8 not completed, and "Interval 4 — POWER SNATCHES" shows 0 reps not completed

#### Scenario: Split in metres
- **WHEN** minute 3 counts 12 valid HANDSTAND WALK reps, each rep 5 m
- **THEN** "Minute 3 — HANDSTAND WALK" shows 60 m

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
