# File Explorer SDK

A lightweight, in-memory SDK for managing hierarchical files and folders, with a React interface.

![TypeScript](https://img.shields.io/badge/TypeScript-SDK-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-UI-61DAFB?logo=react&logoColor=black)
![Storage](https://img.shields.io/badge/Storage-In--Memory-475569)

---

The SDK provides operations for creating, renaming, moving, and deleting files and folders. Its React interface subscribes to SDK updates and renders the directory tree.

## Implemented Features

- Create a root folder and nested files or folders.
- Render the directory hierarchy in React.
- Retrieve individual nodes by ID.
- Rename, move, and delete files or folders.
- Undo and redo successful mutations.
- Subscribe to SDK changes through React’s `useSyncExternalStore`.
- Store immutable node references and restore them through event-based history.
- Return structured success and error responses.

## Architecture

The SDK is split into three parts:

- **Manager:** Public API used by the React app. It validates requests and notifies subscribers when data changes.
- **NodeRepository:** Stores nodes in a `Map` and handles file and folder operations, including undo and redo.
- **React UI:** Uses Context to share the Manager and `useSyncExternalStore` to render updates from the SDK.

## Data Flow
```text
React UI
   │ operation
   ▼
Manager
   │ validates and forwards
   ▼
NodeRepository
   │ updates nodes and history
   ▼
Manager
   │ notifies subscribers
   ▼
React reads updated snapshots
```
## Manual Testing Screenshots

Manual testing was performed through the React application. Screenshots are available here:

[View manual testing screenshots]: (https://drive.google.com/drive/folders/1-szA7O9sfhPHUlMl-RozqFc_EUBBFOjl?usp=drive_link)

Automated tests have not been added yet.

## Current Limitations

- Automated tests have not been added.
- Search and filtering are not implemented.
- Duplicate file or folder names are allowed within the same folder.
- The root folder cannot be moved or deleted.

## Development Challenges

- Windows Application Control blocked Vite’s native dependencies.
- Resolving local runtime and deployment issues took extra time.
- I prioritized the core SDK and React integration over optional features.


