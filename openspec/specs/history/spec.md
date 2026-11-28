# history Specification

## Purpose

Lets the owner look back at the sessions in which they were the judged athlete, see each one's result, and delete the ones they no longer want.

## Requirements

### Requirement: History lists own sessions only
History SHALL list the owner's own sessions (where the owner's profile was the judged athlete), newest first. Sessions in which the owner was the judge SHALL NOT appear. Without a profile or without own sessions, History SHALL show "No sessions yet".

#### Scenario: Mixed sessions
- **WHEN** the device holds 2 own sessions and 3 sessions the owner judged for others
- **THEN** History lists only the 2 own sessions, newest first

#### Scenario: No profile
- **WHEN** the owner has no profile
- **THEN** History shows "No sessions yet"

### Requirement: History row content
Each History row SHALL show the workout's mode and name, the session's local date and time (e.g. "Oct 15, 2026 · 09:41") and its score computed from the stored events without adjustments.

#### Scenario: FRAN row
- **WHEN** an own FRAN session finished with a time of 04:32 is listed
- **THEN** its row shows FOR TIME, FRAN, its date and time, and 04:32

### Requirement: Session detail
Opening a row SHALL show the same result view as after judging (score, splits, "Judged by <judge alias or anonymous>", "Saved in your history"), with any saved adjustment packages applied, and SHALL NOT offer ADJUST RESULT. If the session no longer exists, History SHALL be shown instead.

#### Scenario: Open a session
- **WHEN** the owner taps a FRAN row judged by "Leo"
- **THEN** the detail shows FRAN's score and splits and "Judged by Leo", with no ADJUST RESULT

#### Scenario: Missing session
- **WHEN** a session detail is opened for a session that was deleted
- **THEN** the History list is shown

### Requirement: Deleting from History
The detail SHALL offer DELETE SESSION, asking "Delete session?" — "This cannot be undone." Confirming SHALL delete the session with its adjustment packages and return to the list, which SHALL no longer include it.

#### Scenario: Delete confirmed
- **WHEN** the owner confirms deleting a session
- **THEN** the list is shown without that session

#### Scenario: Delete cancelled
- **WHEN** the owner cancels the confirmation
- **THEN** the session remains

### Requirement: The session list scrolls
History SHALL let the owner scroll through all of their sessions when they don't fit on the screen.

#### Scenario: More sessions than fit
- **WHEN** the owner has more sessions than fit on the screen
- **THEN** scrolling reaches the oldest one, and opening it shows its detail

### Requirement: Certified sessions
An own session whose judge was identified by QR SHALL be certified, and one with an anonymous judge SHALL NOT be. Certified follows from the stored judge alone, so it SHALL hold for sessions saved before it existed. History SHALL show a `CERTIFIED` tag beside the workout's mode in the row, and beside "Judged by <alias>" in the detail. An uncertified session SHALL show no tag. The result shown right after judging SHALL show no tag.

#### Scenario: Row of a certified session
- **WHEN** an own FRAN session judged by "Leo", who was scanned by QR, is listed
- **THEN** its row shows FOR TIME with a `CERTIFIED` tag beside it, then FRAN, its date and time, and its score

#### Scenario: Row of an anonymously judged session
- **WHEN** an own CINDY session whose judge stayed anonymous is listed
- **THEN** its row shows no `CERTIFIED` tag

#### Scenario: Detail of a certified session
- **WHEN** the owner opens a session judged by "Leo"
- **THEN** the detail shows "Judged by Leo" with a `CERTIFIED` tag beside it

#### Scenario: Detail of an anonymously judged session
- **WHEN** the owner opens a session whose judge stayed anonymous
- **THEN** the detail shows "Judged by anonymous" and no `CERTIFIED` tag

#### Scenario: Session saved before certification existed
- **WHEN** a session saved before this change with a scanned judge is listed
- **THEN** its row shows the `CERTIFIED` tag

#### Scenario: Result right after judging
- **WHEN** the owner finishes being judged by a scanned judge
- **THEN** the result shows "Judged by <alias>" and no `CERTIFIED` tag
