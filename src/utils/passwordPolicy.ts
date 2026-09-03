import { isRequired } from "./validation";

export const PASSWORD_POLICY = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecialChar: true,
};

export const hasUppercase = (value: string): boolean => {
    if (!value) return true;
    return /[A-Z]/.test(value);
};

export const hasLowercase = (value: string): boolean => {
    if (!value) return true;
    return /[a-z]/.test(value);
};

export const hasNumber = (value: string): boolean => {
    if (!value) return true;
    return /\d/.test(value);
};

export const hasSpecialChar = (value: string): boolean => {
    if (!value) return true;
    return /[@$!%*?&]/.test(value);
};

/**
 * Reusable validation rules for any new password field.
 * Returns detailed error messages for each missing requirement.
 */
export const strongPasswordRules = [
    { check: isRequired, message: "Password is required" },
    { check: (val: string) => !val || val.length >= PASSWORD_POLICY.minLength, message: `Password must be at least ${PASSWORD_POLICY.minLength} characters long` },
    { check: hasUppercase, message: "Password must contain at least one uppercase letter" },
    { check: hasLowercase, message: "Password must contain at least one lowercase letter" },
    { check: hasNumber, message: "Password must contain at least one number" },
    { check: hasSpecialChar, message: "Password must contain at least one special character (e.g. @, $, !, %, *, ?, &)" }
];
