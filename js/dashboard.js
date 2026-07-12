/**
 * Dashboard Controller
 */

import { getCurrentUser, logout, getUsers, showToast, initTheme, toggleTheme } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme
  initTheme();

  // 1. Session Protection check
  const activeUser = getCurrentUser();
  if (!activeUser) {
    // If session is missing, immediately redirect to login page
    window.location.replace('login.html');
    return;
  }

  // DOM Elements
  const themeToggle = document.getElementById('theme-toggle');
  const logoutBtn = document.getElementById('logout-btn');
  const welcomeMessage = document.getElementById('welcome-message');
  const avatarInitials = document.getElementById('avatar-initials');
  const profileUsername = document.getElementById('profile-username');
  const profileEmail = document.getElementById('profile-email');
  const loginTimeEl = document.getElementById('login-time');
  const sessionStatusEl = document.getElementById('session-status');
  
  // Stats Card Elements
  const totalUsersStat = document.getElementById('stat-total-users');
  const regDateStat = document.getElementById('stat-reg-date');
  const durationStat = document.getElementById('stat-session-duration');

  // Theme Toggle Button Event
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = toggleTheme();
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }

  // Set Profile Information
  if (welcomeMessage) welcomeMessage.textContent = `Welcome back, ${activeUser.username}!`;
  if (profileUsername) profileUsername.textContent = activeUser.username;
  if (profileEmail) profileEmail.textContent = activeUser.email;
  
  // Format Login Time
  if (loginTimeEl && activeUser.loginTime) {
    const loginDate = new Date(activeUser.loginTime);
    loginTimeEl.textContent = loginDate.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'medium'
    });
  }

  // Set Session Status
  if (sessionStatusEl) {
    sessionStatusEl.innerHTML = `
      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        Active Session
      </span>
    `;
  }

  // Set Avatar Initials
  if (avatarInitials) {
    avatarInitials.textContent = getInitials(activeUser.username);
  }

  // Populate Statistics Cards
  if (totalUsersStat) {
    const totalUsers = getUsers().length;
    totalUsersStat.textContent = totalUsers;
  }

  if (regDateStat) {
    const users = getUsers();
    const dbUser = users.find(u => u.id === activeUser.id);
    if (dbUser && dbUser.registeredAt) {
      const regDate = new Date(dbUser.registeredAt);
      regDateStat.textContent = regDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } else {
      regDateStat.textContent = 'Demo Account';
    }
  }

  // Live Session Duration Timer
  if (durationStat && activeUser.loginTime) {
    const startTime = new Date(activeUser.loginTime).getTime();
    
    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = now - startTime;
      
      // Calculate hours, minutes, seconds
      const hrs = Math.floor(difference / (1000 * 60 * 60));
      const mins = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((difference % (1000 * 60)) / 1000);
      
      const formatted = [
        hrs.toString().padStart(2, '0'),
        mins.toString().padStart(2, '0'),
        secs.toString().padStart(2, '0')
      ].join(':');
      
      durationStat.textContent = formatted;
    };
    
    // Run immediately and then every second
    updateTimer();
    setInterval(updateTimer, 1000);
  }

  // Logout Flow
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      showToast("Logging out... Goodbye!", "info");
      
      // Delay logout to let toast show nicely
      setTimeout(() => {
        logout();
        window.location.replace('login.html');
      }, 1000);
    });
  }

  /**
   * Generates display initials from a username.
   * e.g., "John Doe" -> "JD", "Sarah" -> "SA"
   * 
   * @param {string} username 
   * @returns {string} Two character initials uppercase
   */
  function getInitials(username) {
    if (!username) return 'U';
    const trimmed = username.trim();
    const parts = trimmed.split(/[\s._-]+/);
    
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    
    if (trimmed.length >= 2) {
      return trimmed.slice(0, 2).toUpperCase();
    }
    
    return trimmed.charAt(0).toUpperCase() + 'S';
  }
});
