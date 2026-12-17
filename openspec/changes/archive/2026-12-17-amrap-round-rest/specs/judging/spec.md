# Spec Delta

## MODIFIED Requirements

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
