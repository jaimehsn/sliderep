# Spec Delta

## REMOVED Requirements

### Requirement: Workout selection
**Reason**: The separate SELECT WORKOUT screen duplicated the Library's WORKOUTS list (change `start-from-library`). Its scenarios "Picking a workout" and "Picking an own workout" move to the Library, and "New workout is unavailable" no longer applies, since the Library offers NEW.
**Migration**: Replaced by "Workout selection is the Library" below. A session starts with START on a workout's Library detail.

## ADDED Requirements

### Requirement: Workout selection is the Library
Workout selection SHALL be the Library's WORKOUTS list: the built-in workouts followed by the owner's non-archived workouts, own ones marked as own. A session SHALL start with START on a workout's Library detail, which SHALL continue to role selection for that workout. There SHALL be no other workout list for starting a session.

#### Scenario: Picking a workout
- **WHEN** the owner taps CINDY in the Library and then START
- **THEN** role selection for CINDY is shown

#### Scenario: Picking an own workout
- **WHEN** the owner taps an own workout in the Library and then START
- **THEN** role selection for that workout is shown, and judging runs its content

#### Scenario: Back from role selection
- **WHEN** the owner taps ✕ on role selection
- **THEN** the workout's Library detail is shown

## MODIFIED Requirements

### Requirement: Session flow navigation
Within the session flow, the OS swipe-back gesture SHALL be disabled. Each step SHALL replace the previous one once passed, so going back from the run or result returns to the workout's Library detail. The result shown after judging SHALL offer a ✕ that returns to the hub. Reaching role selection without a chosen workout, or the run or result without a configured session, SHALL redirect to the Library.

#### Scenario: Back from the result
- **WHEN** the owner presses hardware back on the result
- **THEN** the workout's Library detail is shown

#### Scenario: Closing the result
- **WHEN** the owner taps ✕ on the result shown after judging
- **THEN** the hub is shown and the session flow is left

#### Scenario: Leaving the flow clears it
- **WHEN** the owner leaves the session flow back to the hub
- **THEN** the chosen workout, the role, the other person and the judged events of that session are discarded from memory

#### Scenario: Role selection without a chosen workout
- **WHEN** role selection is opened directly, without starting a workout from the Library first
- **THEN** the Library is shown instead, and no workout is chosen on the owner's behalf
