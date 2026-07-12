/**
 * Validates whether an email address matches a standard format.
 * 
 * @param {string} email 
 * @returns {boolean} True if the email is valid.
 */
export function validateEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase().trim());
}

/**
 * Validates a password against complexity requirements:
 * - Minimum 8 characters
 * - At least one numeric digit
 * 
 * @param {string} password 
 * @returns {object} { isValid: boolean, error: string|null }
 */
export function validatePassword(password) {
  if (!password || password.length < 8) {
    return {
      isValid: false,
      error: "Password must be at least 8 characters long."
    };
  }
  
  const hasNumber = /\d/.test(password);
  if (!hasNumber) {
    return {
      isValid: false,
      error: "Password must contain at least one number."
    };
  }
  
  return {
    isValid: true,
    error: null
  };
}

/**
 * Evaluates the strength of a password and returns a score, description, and UI color.
 * 
 * @param {string} password 
 * @returns {object} { score: number, label: string, colorClass: string, widthClass: string }
 */
export function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, label: 'Empty', colorClass: 'bg-slate-300 dark:bg-slate-700', widthClass: 'w-0' };
  }
  
  let score = 0;
  
  // Length check
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  
  // Complexity checks
  if (/\d/.test(password)) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  
  // Limit score to maximum 4
  const finalScore = Math.min(4, score);
  
  switch (finalScore) {
    case 0:
    case 1:
      return { 
        score: 1, 
        label: 'Weak', 
        colorClass: 'bg-red-500', 
        widthClass: 'w-1/4' 
      };
    case 2:
      return { 
        score: 2, 
        label: 'Fair', 
        colorClass: 'bg-orange-400', 
        widthClass: 'w-2/4' 
      };
    case 3:
      return { 
        score: 3, 
        label: 'Good', 
        colorClass: 'bg-yellow-400', 
        widthClass: 'w-3/4' 
      };
    case 4:
      return { 
        score: 4, 
        label: 'Strong', 
        colorClass: 'bg-emerald-500', 
        widthClass: 'w-full' 
      };
    default:
      return { score: 0, label: 'Empty', colorClass: 'bg-slate-300', widthClass: 'w-0' };
  }
}
