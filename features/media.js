/**
 * Media handling (audio, video, images, playlists)
 */

import { getPlatform } from '../core/platform.js';

/**
 * Handle dropped media files
 */
export async function handleMediaDrop(files, noteElement) {
  const platform = getPlatform();
  const mediaFiles = Array.from(files).filter(file => 
    file.type.startsWith('audio/') || 
    file.type.startsWith('video/') || 
    file.type.startsWith('image/')
  );
  
  if (mediaFiles.length === 0) return;
  
  for (const file of mediaFiles) {
    if (file.type.startsWith('audio/')) {
      await insertAudio(file, noteElement);
    } else if (file.type.startsWith('video/')) {
      await insertVideo(file, noteElement);
    } else if (file.type.startsWith('image/')) {
      await insertImage(file, noteElement);
    }
  }
}

/**
 * Insert audio file into note
 */
async function insertAudio(file, noteElement) {
  const body = noteElement.querySelector('.note-body');
  if (!body) return;
  
  const url = URL.createObjectURL(file);
  const audio = document.createElement('audio');
  audio.src = url;
  audio.controls = true;
  audio.style.width = '100%';
  audio.style.marginTop = '8px';
  
  body.appendChild(audio);
  
  // Trigger save
  if (typeof window.scheduleSave === 'function') {
    window.scheduleSave('Audio added.');
  }
}

/**
 * Insert video file into note
 */
async function insertVideo(file, noteElement) {
  const body = noteElement.querySelector('.note-body');
  if (!body) return;
  
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = url;
  video.controls = true;
  video.style.width = '100%';
  video.style.maxHeight = '300px';
  video.style.marginTop = '8px';
  
  body.appendChild(video);
  
  // Trigger save
  if (typeof window.scheduleSave === 'function') {
    window.scheduleSave('Video added.');
  }
}

/**
 * Insert image file into note
 */
async function insertImage(file, noteElement) {
  const body = noteElement.querySelector('.note-body');
  if (!body) return;
  
  const url = URL.createObjectURL(file);
  const img = document.createElement('img');
  img.src = url;
  img.style.maxWidth = '100%';
  img.style.height = 'auto';
  img.style.marginTop = '8px';
  img.style.display = 'block';
  
  body.appendChild(img);
  
  // Trigger save
  if (typeof window.scheduleSave === 'function') {
    window.scheduleSave('Image added.');
  }
}

/**
 * Initialize drag and drop for media files
 */
export function initMediaDropHandling() {
  const container = document.getElementById('sticky-notes-container');
  if (!container) return;
  
  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });
  
  container.addEventListener('drop', async (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      // Find the note element under the drop point
      const noteElement = e.target.closest('.note');
      if (noteElement) {
        await handleMediaDrop(files, noteElement);
      } else {
        // Create a new note for dropped files
        const { createNoteData, createNoteElement, upsertNoteData } = await import('./notes.js');
        const { getState } = await import('../core/state.js');
        const state = getState();
        if (state.currentBoardId) {
          const note = createNoteData();
          const rect = container.getBoundingClientRect();
          note.x = e.clientX - rect.left - 100;
          note.y = e.clientY - rect.top - 100;
          upsertNoteData(note);
          const el = createNoteElement(note);
          if (el) {
            await handleMediaDrop(files, el);
          }
        }
      }
    }
  });
}

