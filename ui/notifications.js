/**
 * Notification system for status messages and errors
 */

/**
 * Show notification
 */
export function showNotification(message, type = 'info', duration = 3000) {
  // Remove existing notifications
  const existing = document.querySelector('.bytepad-notification');
  if (existing) {
    existing.remove();
  }
  
  const notification = document.createElement('div');
  notification.className = `bytepad-notification bytepad-notification-${type}`;
  notification.textContent = message;
  
  // Style
  Object.assign(notification.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '12px 16px',
    borderRadius: '4px',
    backgroundColor: type === 'error' ? '#ff4444' : type === 'success' ? '#44ff44' : '#4444ff',
    color: '#fff',
    zIndex: '1000',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    animation: 'slideIn 0.3s ease-out'
  });
  
  document.body.appendChild(notification);
  
  // Auto remove
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 300);
  }, duration);
  
  return notification;
}

/**
 * Show error notification
 */
export function showError(message, duration = 5000) {
  return showNotification(message, 'error', duration);
}

/**
 * Show success notification
 */
export function showSuccess(message, duration = 3000) {
  return showNotification(message, 'success', duration);
}

/**
 * Show info notification
 */
export function showInfo(message, duration = 3000) {
  return showNotification(message, 'info', duration);
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

