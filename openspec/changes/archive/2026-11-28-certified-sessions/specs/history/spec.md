# Spec Delta

## ADDED Requirements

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
