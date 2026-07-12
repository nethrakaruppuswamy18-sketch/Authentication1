/**
 * Login Form Controller
 */

import { hashPassword } from './hash.js';
import { getCurrentUser, setCurrentUser, getUsers, showToast, initTheme, toggleTheme } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme
  initTheme();

  // 1. Auto-login check if session already exists
  const activeUser = getCurrentUser();
  if (activeUser) {
    showToast(`Welcome back, ${activeUser.username}! Redirecting...`, "success");
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1200);
    return;
  }

  // DOM Elements
  const themeToggle = document.getElementById('theme-toggle');
  const loginForm = document.getElementById('login-form');
  const loginInput = document.getElementById('username-email'); // Can be username or email
  const passwordInput = document.getElementById('password');
  const rememberMeCheckbox = document.getElementById('remember-me');
  const togglePasswordBtn = document.getElementById('toggle-password');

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

  // Toggle Password Visibility
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', () => {
      const isPassword = passwordInput.getAttribute('type') === 'password';
      passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
      const icon = togglePasswordBtn.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }

  // Form Submission Flow
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const usernameOrEmail = loginInput.value.trim();
      const password = passwordInput.value;
      const rememberMe = rememberMeCheckbox ? rememberMeCheckbox.checked : false;

      // 1. Empty field checks
      if (!usernameOrEmail || !password) {
        showToast("Please enter both username/email and password.", "error");
        return;
      }

      // Show Loading spinner on login button
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Verifying...
      `;

      try {
        // Retrieve users
        const users = getUsers();
        
        // Hash the input password to match stored hash
        const hashedInputPassword = await hashPassword(password);
        
        // Find matching credentials (case insensitive for login input)
        const matchInputLower = usernameOrEmail.toLowerCase();
        const matchedUser = users.find(user => {
          const isUserMatch = user.username.toLowerCase() === matchInputLower || user.email.toLowerCase() === matchInputLower;
          const isPassMatch = user.password === hashedInputPassword;
          return isUserMatch && isPassMatch;
        });

        // Add a small artificial delay (e.g. 800ms) for professional layout feeling (visual verification)
        await new Promise(resolve => setTimeout(resolve, 800));

        if (!matchedUser) {
          // Do not specify whether username or password was incorrect for security reasons
          showToast("Invalid username/email or password.", "error");
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
          return;
        }

        // Set session
        setCurrentUser(matchedUser, rememberMe);

        showToast("Login successful! Redirecting to dashboard...", "success");

        // Redirect after 1.2s to dashboard
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1200);

      } catch (err) {
        console.error("Login verification error:", err);
        showToast("An error occurred during verification. Please try again.", "error");
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }
});
