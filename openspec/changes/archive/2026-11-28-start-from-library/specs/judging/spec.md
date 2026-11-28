# Spec Delta

## MODIFIED Requirements

### Requirement: Abort in progress
While judging is in progress, tapping the timer or pressing the hardware back button SHALL ask "Abort session?" with "Data will be lost." Confirming SHALL leave the session without saving anything; cancelling SHALL continue judging.

#### Scenario: Abort confirmed
- **WHEN** the judge taps the timer and confirms Abort
- **THEN** the session is discarded and the owner returns to the workout's Library detail

#### Scenario: Abort cancelled
- **WHEN** the judge presses hardware back and chooses Cancel
- **THEN** judging continues with the clock and count unchanged
