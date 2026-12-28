import DOMPurify from 'dompurify';

/**
 * Recursively sanitizes strings within an object or array to prevent XSS.
 * Non-string values (numbers, booleans, null, etc.) are returned as-is.
 * @param data The data to sanitize
 * @returns Sanitized data
 */
export const sanitizeData = (data: any, parentKey?: string): any => {
  if (typeof data === 'string') {
    // Preserve base64 file payloads intact (validated on backend with magic bytes & size limits)
    if (parentKey === 'file_data') {
      return data;
    }
    // Preserve rich HTML for rich-text editor fields (Instruction and Acknowledgement)
    if (parentKey && ['instruction', 'ack_page', 'custom_instruction', 'custom_ack', 'content', 'html'].includes(parentKey)) {
      return DOMPurify.sanitize(data, {
        ALLOWED_TAGS: [
          'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
          'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
          'b', 'strong', 'i', 'em', 'u', 's', 'strike',
          'ul', 'ol', 'li', 'br', 'hr', 'button'
        ],
        ALLOWED_ATTR: [
          'style', 'contenteditable', 'title', 'class', 'border', 'cellpadding',
          'cellspacing', 'colspan', 'rowspan', 'width', 'align',
          'data-dynamic-section', 'data-dynamic-param'
        ],
        ADD_ATTR: ['contenteditable', 'data-dynamic-section', 'data-dynamic-param']
      });
    }
    // Sanitize the string, stripping all HTML tags for standard input fields
    return DOMPurify.sanitize(data, { ALLOWED_TAGS: [] }).trim();
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item, parentKey));
  }

  if (data !== null && typeof data === 'object') {
    // Prevent sanitization of special objects like File or Blob
    if (data instanceof File || data instanceof Blob) {
      return data;
    }

    const sanitizedObj: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitizedObj[key] = sanitizeData(data[key], key);
      }
    }
    return sanitizedObj;
  }

  return data;
};
