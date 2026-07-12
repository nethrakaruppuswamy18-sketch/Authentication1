/**
 * Core authentication state and local user database helper module.
 */

// Key definitions for LocalStorage / SessionStorage
const USERS_KEY = 'auth_system_users';
const CURRENT_USER_KEY = 'currentUser';

/**
 * Retrieves all registered users from localStorage.
 * @returns {Array} List of user objects
 */
export function getUsers() {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
}

/**
 * Saves a new user to the localStorage user store.
 * @param {object} user 
 */
export function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Checks if a user already exists with the given username or email.
 * @param {string} username 
 * @param {string} email 
 * @returns {object} { usernameExists: boolean, emailExists: boolean }
 */
export function checkUserExists(username, email) {
  const users = getUsers();
  const lowerUsername = username.toLowerCase().trim();
  const lowerEmail = email.toLowerCase().trim();
  
  return {
    usernameExists: users.some(u => u.username.toLowerCase() === lowerUsername),
    emailExists: users.some(u => u.email.toLowerCase() === lowerEmail)
  };
}

/**
 * Gets the current active user session, if any.
 * Checks both persistent (localStorage) and transient (sessionStorage) stores.
 * @returns {object|null} The session user object or null
 */
export function getCurrentUser() {
  const persistentSession = localStorage.getItem(CURRENT_USER_KEY);
  if (persistentSession) {
    return JSON.parse(persistentSession);
  }
  
  const transientSession = sessionStorage.getItem(CURRENT_USER_KEY);
  if (transientSession) {
    return JSON.parse(transientSession);
  }
  
  return null;
}

/**
 * Sets the current active user session.
 * 
 * @param {object} user - User session info (excluding password hash for safety)
 * @param {boolean} rememberMe - If true, saves to localStorage; else to sessionStorage.
 */
export function setCurrentUser(user, rememberMe = false) {
  const sessionData = {
    id: user.id,
    username: user.username,
    email: user.email,
    loginTime: new Date().toISOString()
  };
  
  const dataStr = JSON.stringify(sessionData);
  if (rememberMe) {
    localStorage.setItem(CURRENT_USER_KEY, dataStr);
  } else {
    sessionStorage.setItem(CURRENT_USER_KEY, dataStr);
  }
}

/**
 * Logs out the current user, clearing session storage.
 */
export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
  sessionStorage.removeItem(CURRENT_USER_KEY);
}

/**
 * Initializes light/dark theme preference on document.
 */
export function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

/**
 * Toggles the document theme between dark and light, saving preference.
 * @returns {boolean} True if theme is now dark
 */
export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  return isDark;
}

/**
 * Shows a beautiful glassmorphic animated toast notification in the UI.
 * 
 * @param {string} message - Notification text
 * @param {'success'|'error'|'warning'|'info'} type - Type of toast
 */
export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-5 right-5 flex flex-col gap-3 max-w-sm w-full px-4 md:px-0 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast pointer-events-auto flex items-center gap-3 p-4 rounded-xl shadow-lg border text-sm transition-all duration-300 transform glass`;
  
  // Custom styling based on type
  let icon = 'info';
  let colors = '';
  if (type === 'success') {
    icon = 'check-circle';
    colors = 'border-emerald-200 dark:border-emerald-800/30 text-emerald-800 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/40';
  } else if (type === 'error') {
    icon = 'alert-triangle';
    colors = 'border-red-200 dark:border-red-800/30 text-red-800 dark:text-red-300 bg-red-50/90 dark:bg-red-950/40';
  } else if (type === 'warning') {
    icon = 'alert-circle';
    colors = 'border-amber-200 dark:border-amber-800/30 text-amber-800 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-950/40';
  } else {
    icon = 'info';
    colors = 'border-purple-200 dark:border-purple-800/30 text-purple-800 dark:text-purple-300 bg-purple-50/90 dark:bg-purple-950/40';
  }

  toast.className += ` ${colors}`;

  toast.innerHTML = `
    <i data-lucide="${icon}" class="w-5 h-5 flex-shrink-0 text-current"></i>
    <div class="flex-grow font-medium text-current leading-relaxed">${message}</div>
    <button class="toast-close opacity-60 hover:opacity-100 transition-opacity cursor-pointer text-current">
      <i data-lucide="x" class="w-4 h-4"></i>
    </button>
  `;

  container.appendChild(toast);
  
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Handle manual close
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => {
    toast.style.animation = 'toastExit 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove after 4 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.animation = 'toastExit 0.3s ease-in forwards';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.remove();
        }
      }, 300);
    }
  }, 4000);
}
