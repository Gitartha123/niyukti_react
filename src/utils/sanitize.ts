import DOMPurify from 'dompurify';

/**
 * Recursively sanitizes strings within an object or array to prevent XSS.
 * Non-string values (numbers, booleans, null, etc.) are returned as-is.
 * @param data The data to sanitize
 * @returns Sanitized data
 */
export const sanitizeData = (data: any): any => {
  if (typeof data === 'string') {
    // Sanitize the string, stripping all HTML tags
    return DOMPurify.sanitize(data, { ALLOWED_TAGS: [] }).trim();
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }

  if (data !== null && typeof data === 'object') {
    // Prevent sanitization of special objects like File or Blob
    if (data instanceof File || data instanceof Blob) {
      return data;
    }

    const sanitizedObj: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitizedObj[key] = sanitizeData(data[key]);
      }
    }
    return sanitizedObj;
  }

  return data;
};
