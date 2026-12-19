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



Create file and folder 
1. Logic part in sdk
  In manager we are getting 
  1. Using createRootDirectory.--Only one root file for now.
  2. Using creat with name , type , parentId;
  3. Validate name not null,undefiende, string type, not empty string
  4. Type file or folder only , validate this.
  5. parentId if "root" or parent id, validate this also. uuid using patten test also, --done
  check cryptoid exist or not if not we are using data time okay.--done
  6. call the node create function with name , type and parentId

  Node 
  1. We have the create function parameter : name , type , parentId
  2. validation 1. if parentId == "root" check already root id present or not if present send error with code also.
  3. validation 2: find that parentId in the map if not send the invalide parentId
  4. create the uuid or data , childNode empty array
  5. create a node and store in map
  return in proper response structure.
 check this working or not.
2. React intregration part.
 1. React we create context and wrap app , only thing is this share the manager with child.
 2. Layout define
  header
  search bar
  filter in bubble for
  create root folder or folder list
  each enitity file/folder we represent in one reuse component
  level wise we rerender 

Enity of reuses component for in tree have option like add button in folder with three dot we have edit , move , delete.


one model structure to create , delete , move , rename.

 
3. Test


# IMP : We are using immutabke frozeen data store each time create new one on update.## Retrivel or all item 
Here we not need this expalin
## Retrivel of single item.
We are using one rootnode subscriber and other subscriber on each nodeId we have
in Node tree so this change not re-render all only the change one that we wants.
In TreeNode(enity that render tree structure)










## Rename:
1. We call the rename function from manager passing id & new name.
2. We verify new name is valide,id also
3. send to noderepo to rename.
4. noderepo rename function we get id and name
5. find id in map id not exist then we error.
6. now we know map exit this id and name is valide
7. change name and remain other frozen.

## Move to 
Remain:
//  Need to validate that name based while move in changToNode.(valideMoveDirectory)
1. Frontend send changeID , changeToId to moveDirectory manager fuctntion.
2. Manager validate both id are string or valude ids.
3. Send to nodeRepo function moveDirectory(same parameters);
4. nodeRepo moveDirectory
5. store in variable and validate each one it exit or not 
6. check changeToNode is folder not file.
7. check isValidMove function pass same.
8. check to parent from chaneToId node 
9. if where id == changeID is invalide
10. If we reach to where parentId is "" we stop its valide one.
11. If this is invalide send proper error .
12. Send successful resp.


## Ui of create -root folder ,file, move --file to folder(not root one),rename-- all, Folder collap open

1. Create Root node --Done
2. TreeNode load all data properly.

3. Create file option only on folder.(handle error properly).--Done

4. Move file option to anothe folder.

5. Rename to all

6. Collap and expand folder(can skip)



1. Delete implementation
2. Ui delete implementation
3. Undo redo logic.
4. Ui Implemntation.
5. Docs and deploy
 Ui changes.--Done
(With search and implentation logic)

6. Search logic and implementation

1. Delete Implmentation
 When user click on delete expose to sdk manger function
 Validate ids
 call node function delete 
 nodeFunction delete we have 
 1. check this id exit
 2. if file delete simply
 3. if folder type then we delete all folder from map that node to bottom

1. undo/redo 
  1. wrapper we created their we share the event(create , delete , rename, move)
  2. We have the undo redo stack.
  3. create event
  ```js
  {
    before:[]
    after:[]
  }
  ```
  

Issues:
No same name file folder in one okay.
Move time only acendent fil
P