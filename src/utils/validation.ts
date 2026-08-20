/**
 * Common validation utilities for form inputs.
 * These can be used across any form in the application.
 */

// Check if a value is provided (not empty, null, or undefined)
export const isRequired = (value: string | number | null | undefined): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string' && value.trim() === '') return false;
    return true;
};

// Check if a string is a valid email address
export const isValidEmail = (email: string): boolean => {
    if (!email) return true; // Let isRequired handle empty checks
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Check if a string is a valid phone number (10 digits, adjust regex as needed)
export const isValidPhone = (phone: string): boolean => {
    if (!phone) return true;
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone);
};

// Check minimum length
export const isMinLength = (value: string, min: number): boolean => {
    if (!value) return true;
    return value.trim().length >= min;
};

// Check maximum length
export const isMaxLength = (value: string, max: number): boolean => {
    if (!value) return true;
    return value.trim().length <= max;
};

// Check if a string contains only numeric characters
export const isNumeric = (value: string): boolean => {
    if (!value) return true;
    const numericRegex = /^\d+$/;
    return numericRegex.test(value);
};

// Check if a string contains only letters
export const isAlphabetic = (value: string): boolean => {
    if (!value) return true;
    const alphaRegex = /^[a-zA-Z\s]+$/;
    return alphaRegex.test(value);
};

// Check if a string contains only letters and numbers (with spaces)
export const isAlphaNumeric = (value: string): boolean => {
    if (!value) return true;
    const alphaNumRegex = /^[a-zA-Z0-9\s]+$/;
    return alphaNumRegex.test(value);
};

// Check if a string contains only letters and numbers (NO spaces)
export const isAlphaNumericStrict = (value: string): boolean => {
    if (!value) return true;
    const alphaNumRegex = /^[a-zA-Z0-9]+$/;
    return alphaNumRegex.test(value);
};

// Check if a string contains only letters, numbers, underscores, and dashes
export const isAlphaDash = (value: string): boolean => {
    if (!value) return true;
    const alphaDashRegex = /^[a-zA-Z0-9_-]+$/;
    return alphaDashRegex.test(value);
};

// Check if a string contains letters, numbers, spaces, and basic punctuation
export const isAlphaNumericChars = (value: string): boolean => {
    if (!value) return true;
    const alphaNumCharsRegex = /^[a-zA-Z0-9\s.,\-\/\(\)]+$/;
    return alphaNumCharsRegex.test(value);
};

// Check for a strong password (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char)
export const isStrongPassword = (password: string): boolean => {
    if (!password) return true;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
};

// Validate a URL
export const isValidUrl = (url: string): boolean => {
    if (!url) return true;
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

/**
 * Helper to run multiple validators on a single field and return the first error message.
 * Usage:
 * const error = validateField(value, [
 *   { check: isRequired, message: "This field is required" },
 *   { check: (v) => isMinLength(v, 3), message: "Must be at least 3 characters" }
 * ]);
 */
export const validateField = (
    value: any, 
    rules: { check: (val: any, allValues?: any) => boolean; message: string }[],
    allValues?: any
): string | null => {
    for (const rule of rules) {
        if (!rule.check(value, allValues)) {
            return rule.message;
        }
    }
    return null;
};
