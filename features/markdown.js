/**
 * Markdown rendering and interpretation
 */

/**
 * Simple markdown parser (basic implementation)
 * Can be enhanced with a full markdown library later
 */
export function parseMarkdown(text) {
  if (!text) return '';
  
  let html = text;
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.*?)_/g, '<em>$1</em>');
  
  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
  
  // Line breaks
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

/**
 * Sanitize HTML to prevent XSS
 */
export function sanitizeHTML(html) {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

/**
 * Render markdown in a note element
 */
export function renderMarkdownInNote(noteElement, markdownText) {
  const body = noteElement.querySelector('.note-body');
  if (!body) return;
  
  const html = parseMarkdown(markdownText);
  body.innerHTML = html;
}

/**
 * Toggle markdown rendering for a note
 */
export function toggleMarkdown(noteElement) {
  const body = noteElement.querySelector('.note-body');
  if (!body) return;
  
  if (body.dataset.markdown === 'true') {
    // Switch back to plain text
    body.dataset.markdown = 'false';
    body.contentEditable = 'true';
    body.innerText = body.textContent;
  } else {
    // Switch to markdown
    body.dataset.markdown = 'true';
    body.contentEditable = 'false';
    const text = body.innerText;
    renderMarkdownInNote(noteElement, text);
  }
}

