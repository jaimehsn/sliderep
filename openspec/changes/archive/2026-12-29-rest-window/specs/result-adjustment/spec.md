# Spec Delta

## ADDED Requirements

### Requirement: Time given back around a rest window
On a For Time or Chipper block with a rest window, the time given back SHALL be work time: it SHALL be counted without the window, and later events SHALL move earlier by it as if the window weren't there, then back around the window. No event SHALL move into the window, and the window itself SHALL NOT move.

#### Scenario: Time given back before the window
- **WHEN** a For Time with 60 s of rest at 5:00 gives back 2 seconds at 3:00, and has events at 4:59 and 7:30
- **THEN** they move to 4:57 and 7:28

#### Scenario: Time given back across the window
- **WHEN** a position of that For Time now completes on its 4:58 rep instead of its 7:01 one, 63 seconds of work earlier, and a later position has an event at 7:30
- **THEN** that event moves to 6:27, and no event falls between 5:00 and 6:00
