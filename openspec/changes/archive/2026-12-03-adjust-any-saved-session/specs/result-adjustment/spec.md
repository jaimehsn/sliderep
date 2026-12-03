## REMOVED Requirements

### Requirement: Who can adjust and when
**Reason**: Adjusting was limited to an owner who judged with a profile. Every saved session can now be adjusted.
**Migration**: Replaced by "Any saved session can be adjusted right after judging".

## ADDED Requirements

### Requirement: Any saved session can be adjusted right after judging
The ADJUST RESULT action SHALL be offered only on the result shown right after judging, for every session that was saved, whatever the owner's role and whether they have a profile. It SHALL be offered only while the session has fewer than 3 adjustment packages, and only while at least one no-rep is left to accept: recorded while its block was running, not accepted yet and not surplus. It SHALL NOT be offered from History, nor for a session that was not saved.

#### Scenario: Registered owner judged an identified athlete
- **WHEN** the owner, with a profile, finishes judging an athlete identified by QR, and gave at least one no-rep
- **THEN** the result shows ADJUST RESULT

#### Scenario: Owner was judged by an identified judge
- **WHEN** the owner, with a profile, finishes a session in which a judge identified by QR gave at least one no-rep
- **THEN** the result shows ADJUST RESULT

#### Scenario: Owner was judged by an anonymous judge
- **WHEN** the owner, with a profile, finishes a session in which an anonymous judge gave at least one no-rep
- **THEN** the result shows ADJUST RESULT

#### Scenario: Owner without a profile judged an identified athlete
- **WHEN** the owner, without a profile, finishes judging an athlete identified by QR, and gave at least one no-rep
- **THEN** the result shows ADJUST RESULT

#### Scenario: Unsaved session
- **WHEN** the owner judged without identifying the athlete, or was judged without a profile, and at least one no-rep was given
- **THEN** ADJUST RESULT is not shown

#### Scenario: Save failed
- **WHEN** saving the finished session fails and at least one no-rep was given
- **THEN** ADJUST RESULT is not shown

#### Scenario: No no-reps to review
- **WHEN** the owner, with a profile, finishes judging an athlete identified by QR without giving any no-rep
- **THEN** ADJUST RESULT is not shown

#### Scenario: Every no-rep accepted
- **WHEN** a saved package accepts the session's only no-rep and the owner returns to the result
- **THEN** ADJUST RESULT is no longer shown

#### Scenario: Viewing from History
- **WHEN** the owner opens a saved session from History
- **THEN** ADJUST RESULT is not shown

## MODIFIED Requirements

### Requirement: Adjustment packages are capped and append-only
A session SHALL accept at most 3 adjustment packages. Each SHALL record the no-reps it accepts, when it was approved and its approver: the session's judge, or nobody when the judge was anonymous or had no profile. Saved packages SHALL NOT be edited or removed, a no-rep accepted in a saved package SHALL stay accepted, and the recorded events SHALL never change.

#### Scenario: Third package saved
- **WHEN** the third package is saved for a session
- **THEN** the adjust screen reads "3 of 3 packages used", SAVE PACKAGE is disabled, and ADJUST RESULT disappears from the result

#### Scenario: Accepted no-rep in a later package
- **WHEN** the owner opens the adjust screen again after saving a package that accepted the no-rep at 00:38
- **THEN** that no-rep shows as accepted and cannot be set back to KEEP

#### Scenario: Approved by the owner as judge
- **WHEN** the owner, with a profile, judged an athlete identified by QR and saves a package
- **THEN** the package records the owner's id as its approver

#### Scenario: Approved by an identified judge
- **WHEN** the owner was judged by a judge identified by QR and saves a package
- **THEN** the package records that judge's id as its approver

#### Scenario: Anonymous judge
- **WHEN** the owner was judged by an anonymous judge and saves a package
- **THEN** the package is saved with no approver

#### Scenario: Owner judged without a profile
- **WHEN** the owner, without a profile, judged an athlete identified by QR and saves a package
- **THEN** the package is saved with no approver

#### Scenario: Packages from before this change
- **WHEN** the app is updated on a phone holding adjustment packages
- **THEN** every package is kept with its approver, and its session shows the same adjusted result as before
