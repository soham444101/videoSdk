// We have one Manager Class that create when user give valide data.
// We have Node that handle node internal create, store ,delete other funct.



Flow
1. Error handling proper.
2. State change working with react check.
3. Pick one feature do end to end.
  0. Substion based working with reach --Done
  1. Create all file and folder properly nested and show also.
  2. Retrive whole structure.(both)
  3. Retrive each item.(both)
  4. Rename(Both)
  5. Move(Both)
  6. Delete(Both)
  7. Search(Both)
  8. 
# File Explorer SDK — Implementation Goals

## Objective

Build a standalone, Map-based File Explorer SDK and React UI. Implement each feature end-to-end (SDK + React + tests) before moving to the next feature.

## Phase 1 — Foundation

- [ ] Initialize the SDK, centralized Map storage and root node.
- [ ] Implement proper error handling: custom errors, error codes and validation.--Done
- [ ] Implement subscriptions: subscribe, unsubscribe and notify.
1. Manager we have #listners to listen events,subscribe function for add subscriber return the referense of listener delete
2. notify function we have to notify to current listners
--Done
- [ ] Integrate React using `useSyncExternalStore`.--Done
- [ ] Verify immutable state updates, stable snapshots and component re-rendering.--Done

## Phase 2 — End-to-End Features

| Order | Feature | SDK | React | Tests |
|---|---|---|---|---|
| 1 | Retrieve and display the whole structure | ☐ | ☐ | ☐ |
| 2 | Create nested files and folders | ☐ | ☐ | ☐ |
| 3 | Retrieve an individual item | ☐ | ☐ | ☐ |
| 4 | Rename | ☐ | ☐ | ☐ |
| 5 | Move | ☐ | ☐ | ☐ |
| 6 | Delete | ☐ | ☐ | ☐ |
| 7 | Undo/Redo | ☐ | ☐ | ☐ |
| 8 | Search, filtering, sorting and pagination | ☐ | ☐ | ☐ |

## Common Mutation Flow

1. React calls an SDK method.
2. Validate the operation.
3. If validation fails, throw an appropriate error without changing state, recording history or notifying subscribers.
4. Prepare the mutation.
5. Commit state and history atomically.
6. Update the cached snapshot.
7. Notify subscribers.
8. React re-renders as needed.

## Architecture Decisions

- Centralized private Map as the source of truth.
- Stable UUIDs and ID-based parent/child relationships.
- Dynamically generated paths.
- Hard deletion from the active Map, retaining deleted subtree objects in history.
- Command-based undo/redo; reuse history entries and clear redo after a new successful mutation.
- Protect internal data from consumer mutation.
- Keep the SDK independent of React.
- Start with direct Map iteration for search.

## Implementation Rules

- Record history from the first successful mutation, even before undo/redo execution is implemented.
- Validate duplicate sibling names case-insensitively, folder-only parenting and invalid moves.
- Complete SDK, UI integration and tests for each feature before proceeding.
- Avoid premature optimization and unnecessary abstractions.
- Introduce advanced search indexes, caching and other optimizations only when needed.

## Next Task

SDK initialization and proper error handling, followed by the subscription mechanism.

## Open Decisions

Detailed error codes, snapshot implementation, history limits and advanced indexing remain to be decided during implementation.
