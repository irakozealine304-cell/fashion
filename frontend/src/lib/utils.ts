export const FB_MAN_AVATAR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%237088a1'/><circle cx='100' cy='75' r='42' fill='%23ffffff'/><path d='M100 125 c-45 0 -75 22 -82 55 c18 13 46 20 82 20 c36 0 64 -7 82 -20 c-7 -33 -37 -55 -82 -55 z' fill='%23ffffff'/></svg>";

export function getSafeImageUrl(url?: string): string {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return FB_MAN_AVATAR;
  }
  return url;
}

