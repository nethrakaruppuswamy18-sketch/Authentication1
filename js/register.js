/**
 * Registration Form Controller
 */

import { hashPassword } from './hash.js';
import { validateEmail, validatePassword, getPasswordStrength } from './validation.js';
import { checkUserExists, saveUser, showToast, initTheme, toggleTheme } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme
  initTheme();

  // DOM Elements
  const themeToggle = document.getElementById('theme-toggle');
  const registerForm = document.getElementById('register-form');
  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirm-password');
  
  // Show/Hide password toggles
  const togglePasswordBtn = document.getElementById('toggle-password');
  const toggleConfirmPasswordBtn = document.getElementById('toggle-confirm-password');

  // Password strength elements
  const strengthMeterContainer = document.getElementById('strength-meter-container');
  const strengthBar = document.getElementById('strength-bar');
  const strengthLabel = document.getElementById('strength-label');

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

  if (toggleConfirmPasswordBtn && confirmPasswordInput) {
    toggleConfirmPasswordBtn.addEventListener('click', () => {
      const isPassword = confirmPasswordInput.getAttribute('type') === 'password';
      confirmPasswordInput.setAttribute('type', isPassword ? 'text' : 'password');
      const icon = toggleConfirmPasswordBtn.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }

  // Real-time Password Strength Meter
  if (passwordInput && strengthMeterContainer && strengthBar && strengthLabel) {
    passwordInput.addEventListener('input', () => {
      const val = passwordInput.value;
      if (val === '') {
        strengthMeterContainer.classList.add('hidden');
        return;
      }
      
      strengthMeterContainer.classList.remove('hidden');
      const strength = getPasswordStrength(val);
      
      // Reset color classes on the bar
      strengthBar.className = 'strength-bar h-2 rounded-full transition-all duration-300';
      strengthBar.classList.add(strength.colorClass);
      
      // Update width and label
      strengthBar.style.width = strength.score === 1 ? '25%' : strength.score === 2 ? '50%' : strength.score === 3 ? '75%' : '100%';
      strengthLabel.textContent = `Strength: ${strength.label}`;
      strengthLabel.className = 'text-xs font-semibold mt-1';
      
      // Label color matches
      if (strength.label === 'Weak') strengthLabel.classList.add('text-red-500');
      else if (strength.label === 'Fair') strengthLabel.classList.add('text-orange-400');
      else if (strength.label === 'Good') strengthLabel.classList.add('text-yellow-500');
      else if (strength.label === 'Strong') strengthLabel.classList.add('text-emerald-500');
    });
  }

  // Form Submission Flow
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = usernameInput.value.trim();
      const email = emailInput.value.trim();
      const password = passwordInput.value;
      const confirmPassword = confirmPasswordInput.value;

      // 1. Validate empty fields
      if (!username || !email || !password || !confirmPassword) {
        showToast("Please fill in all fields.", "error");
        return;
      }

      // 2. Validate username length
      if (username.length < 3) {
        showToast("Username must be at least 3 characters long.", "error");
        return;
      }

      // 3. Validate email format
      if (!validateEmail(email)) {
        showToast("Please enter a valid email address.", "error");
        return;
      }

      // 4. Validate password strength policies
      const passValidation = validatePassword(password);
      if (!passValidation.isValid) {
        showToast(passValidation.error, "error");
        return;
      }

      // 5. Confirm passwords match
      if (password !== confirmPassword) {
        showToast("Passwords do not match.", "error");
        return;
      }

      // Show Loading state on register button
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Registering...
      `;

      try {
        // 6. Check duplicate username or email
        const userCheck = checkUserExists(username, email);
        if (userCheck.usernameExists) {
          showToast("Username is already taken.", "warning");
          resetButton();
          return;
        }
        if (userCheck.emailExists) {
          showToast("Email is already registered.", "warning");
          resetButton();
          return;
        }

        // 7. Secure Hashing
        const hashedPassword = await hashPassword(password);

        // 8. Save User Model
        const newUser = {
          id: crypto.randomUUID ? crypto.randomUUID() : 'user_' + Math.random().toString(36).substr(2, 9),
          username: username,
          email: email,
          password: hashedPassword,
          registeredAt: new Date().toISOString()
        };

        saveUser(newUser);

        // Success Notification
        showToast("Registration successful! Redirecting to login page...", "success");
        
        // Reset form inputs
        registerForm.reset();
        if (strengthMeterContainer) strengthMeterContainer.classList.add('hidden');

        // Redirect after 2 seconds
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);

      } catch (err) {
        console.error("Registration error:", err);
        showToast("An unexpected error occurred during registration. Please try again.", "error");
        resetButton();
      }

      function resetButton() {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }
});
