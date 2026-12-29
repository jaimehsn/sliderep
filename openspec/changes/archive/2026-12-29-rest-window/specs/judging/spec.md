# Spec Delta

## ADDED Requirements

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
