# Spec Delta

## REMOVED Requirements

### Requirement: A saved workout is new and immutable
**Reason**: Own workouts become editable until they are first used (change `workout-lifecycle`), so its scenario "No editing" no longer holds for an unused workout.
**Migration**: Replaced by "Saving a new workout", "Used workouts are immutable" and "Editing an unused workout" below.

## ADDED Requirements

### Requirement: Saving a new workout
SAVE in the editor opened with NEW or DUPLICATE SHALL create a new workout owned by the current profile and SHALL NOT change any existing workout. After saving, the new workout's Library detail SHALL be shown.

#### Scenario: Saving opens its detail
- **WHEN** the owner saves a new workout
- **THEN** its Library detail is shown, and it appears in the Library and in workout selection

### Requirement: Used workouts are immutable
A workout SHALL be used once any saved session on the device refers to it, own or foreign. A used workout SHALL NOT be edited or deleted. A workout SHALL become unused again when its last saved session is deleted.

#### Scenario: Used by an own session
- **WHEN** the owner has been judged once with an own workout
- **THEN** its detail offers no EDIT and no DELETE

#### Scenario: Used only by a foreign session
- **WHEN** the owner has only judged another athlete with an own workout
- **THEN** its detail offers no EDIT and no DELETE

#### Scenario: Unused again
- **WHEN** the owner deletes in History the only session of an own workout
- **THEN** that workout's detail offers EDIT and DELETE again

### Requirement: Editing an unused workout
An unused own workout's detail SHALL offer EDIT, which SHALL open the editor prefilled with that workout's name and content, without " COPY". SAVE SHALL validate as for a new workout and SHALL update that workout in place, keeping its identity, then show its Library detail with the changes. If the workout became used meanwhile, SAVE SHALL be refused with a message and nothing SHALL change. Leaving the editor without saving SHALL change nothing.

#### Scenario: Fixing a rep count
- **WHEN** the owner edits an unused own workout, changes 21 reps to 15 and saves
- **THEN** its detail shows 15 reps, and the Library still lists it once

#### Scenario: Leaving without saving
- **WHEN** the owner opens EDIT and closes the editor with ✕
- **THEN** the workout is unchanged

#### Scenario: Built-in workouts can't be edited
- **WHEN** the owner views FRAN's detail
- **THEN** no EDIT is offered

### Requirement: Deleting an unused workout
An unused own workout's detail SHALL offer DELETE, which SHALL ask "Delete workout?" with "This cannot be undone." Confirming SHALL remove the workout for good and show the Library list. If the workout became used meanwhile, the deletion SHALL be refused and nothing SHALL change.

#### Scenario: Delete confirmed
- **WHEN** the owner deletes an unused own workout and confirms
- **THEN** the Library list is shown without it

#### Scenario: Delete cancelled
- **WHEN** the owner cancels the confirmation
- **THEN** the workout stays listed and its detail stays shown

## MODIFIED Requirements

### Requirement: Archiving an own workout
A used own workout's detail SHALL offer ARCHIVE, which SHALL ask for confirmation and then archive it. Built-in workouts, and unused own workouts, which offer DELETE instead, SHALL NOT offer ARCHIVE. After archiving, the Library list SHALL be shown.

#### Scenario: Archiving
- **WHEN** the owner archives an own workout and confirms
- **THEN** it no longer appears in the Library or in workout selection, and sessions saved with it still show it in History

#### Scenario: Archive cancelled
- **WHEN** the owner cancels the confirmation
- **THEN** the workout stays listed

#### Scenario: No archive while unused
- **WHEN** the owner views an own workout no session uses
- **THEN** its detail offers DELETE and no ARCHIVE
