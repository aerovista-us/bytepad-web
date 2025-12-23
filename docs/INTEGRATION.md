# BytePad Integration Guide

## Overview

BytePad can be embedded in iframes or integrated into host applications (like AeroCoreOS) using the postMessage API.

## Embedding in iframe

```html
<iframe src="bytepad-standalone/index.html" id="bytepad-frame"></iframe>

<script>
  const frame = document.getElementById('bytepad-frame');
  
  // Listen for BytePad messages
  window.addEventListener('message', (event) => {
    if (event.data.source === 'bytepad') {
      console.log('BytePad message:', event.data.type, event.data.data);
    }
  });
  
  // Send commands to BytePad
  frame.contentWindow.postMessage({
    type: 'bytepad-load-board',
    data: { boardId: 'my-board' }
  }, '*');
</script>
```

## Message Protocol

### Messages from BytePad to Host

#### `bytepad-ready`
Sent when BytePad is initialized and ready.

```javascript
{
  type: 'bytepad-ready',
  data: {
    version: '1.0',
    features: ['boards', 'notes', 'media', 'markdown', 'search', 'export']
  },
  source: 'bytepad'
}
```

#### `bytepad-board-loaded`
Sent when a board has been loaded.

```javascript
{
  type: 'bytepad-board-loaded',
  data: { boardId: 'board-id' },
  source: 'bytepad'
}
```

#### `bytepad-note-created`
Sent when a note is created.

```javascript
{
  type: 'bytepad-note-created',
  data: { noteId: 'note-id' },
  source: 'bytepad'
}
```

#### `bytepad-state`
Sent in response to `bytepad-get-state` request.

```javascript
{
  type: 'bytepad-state',
  data: {
    currentBoardId: 'board-id',
    boardCount: 5,
    noteCount: 12
  },
  source: 'bytepad'
}
```

### Messages from Host to BytePad

#### `bytepad-load-board`
Load a specific board.

```javascript
{
  type: 'bytepad-load-board',
  data: { boardId: 'board-id' }
}
```

#### `bytepad-create-note`
Create a new note.

```javascript
{
  type: 'bytepad-create-note',
  data: {
    title: 'Note Title',
    text: 'Note content',
    x: 100,
    y: 100,
    theme: 'classicYellow'
  }
}
```

#### `bytepad-get-state`
Request current state snapshot.

```javascript
{
  type: 'bytepad-get-state'
}
```

## Platform Adapter Integration

When integrating with AeroCoreOS, use the AeroPlatform adapter:

```javascript
// In AeroCoreOS host
import { createAeroPlatform } from './platforms/aero.js';

// BytePad will automatically detect window.aero and use AeroPlatform
```

## Security Considerations

- Always verify message origins in production
- Use specific origins instead of '*' for postMessage
- Validate all data received from BytePad
- Consider CSP headers when embedding

