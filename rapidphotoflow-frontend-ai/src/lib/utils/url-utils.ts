/**
 * Ensures a URL has a protocol (http:// or https://) for external navigation.
 * If no protocol is present, defaults to https://
 * 
 * @param url - The URL to ensure has a protocol
 * @returns The URL with a protocol, or empty string if input is invalid
 * 
 * @example
 * ensureAbsoluteUrl('parshalltree2.arborgold.net') // Returns 'https://parshalltree2.arborgold.net'
 * ensureAbsoluteUrl('https://example.com') // Returns 'https://example.com'
 * ensureAbsoluteUrl('http://example.com') // Returns 'http://example.com'
 */
export function ensureAbsoluteUrl(url: string): string {
  if (!url) return '';
  
  // Trim whitespace from the URL
  const trimmedUrl = url.trim();
  if (!trimmedUrl) return '';
  
  // Check if URL already has a protocol
  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    return trimmedUrl;
  }
  
  // Default to https:// if no protocol is present
  return `https://${trimmedUrl}`;
}

