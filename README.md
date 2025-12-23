# BytePad Standalone

A modular, platform-agnostic sticky note application that works standalone in browsers or embedded in desktop applications.

## Features

- **Multi-board organization** - Create and manage multiple boards of notes
- **Rich notes** - Draggable, resizable notes with themes
- **Media support** - Drag and drop audio, video, and images
- **Markdown rendering** - Basic markdown support in notes
- **Search** - Full-text search across notes
- **Export/Import** - Backup and restore boards
- **Platform abstraction** - Works in browser, Electron, or AeroCoreOS
- **IndexedDB storage** - Persistent storage with automatic migration from localStorage

## Quick Start

1. Open `index.html` in a modern browser
2. Create a board from the splash screen
3. Press `N` to create a new note
4. Drag notes around, resize them, change themes

## Architecture

BytePad is built with a clean separation of concerns:

- **Core** - State management, platform abstraction, storage
- **Features** - Notes, boards, media, markdown, search, export
- **UI** - Splash screen, settings panel, notifications
- **Utils** - Drag, resize, helpers
- **Platforms** - Browser, AeroCoreOS, Electron adapters

## Platform Abstraction

BytePad never directly calls `window.electron` or `window.aero`. All platform-specific code goes through the platform adapter:

```javascript
import { getPlatform } from './core/platform.js';
const platform = getPlatform();
const data = await platform.storage.load('key');
```

## Storage

BytePad uses IndexedDB for persistence. On first load, it automatically migrates data from localStorage if present.

## Integration

See [docs/INTEGRATION.md](docs/INTEGRATION.md) for details on embedding BytePad in other applications.

## Development

The codebase is modular ES6 modules. Each module has a specific responsibility:

- `core/app.js` - Main orchestrator
- `core/state.js` - Application state
- `core/platform.js` - Platform abstraction
- `core/storage.js` - IndexedDB persistence
- `features/*.js` - Feature modules
- `ui/*.js` - UI components

## Keyboard Shortcuts

- `N` - Create new note
- `Ctrl+Z` - Undo
- `Ctrl+Y` - Redo

## License

See project license file.

