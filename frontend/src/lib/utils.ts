export function getSafeImageUrl(url?: string): string {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return '/sani.JPG';
  }
  return url;
}
