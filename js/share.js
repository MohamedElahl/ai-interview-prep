// Share links. On the published site every topic, job roadmap, calculator and the Playground also has a plain page
// (topics/<id>/, roles/<id>/, tools/<id>/, playground/) that chat apps and search engines can read, with a title,
// description and preview image. Share links point there with ?s=1, which forwards people straight into the app.
// Local copies have no such pages (they are made when the site is published), so links use the app's # address.
const published = () => !!document.querySelector('meta[name="app-version"]');
const base = () => location.origin + location.pathname.replace(/[^/]*$/, '');

/** page: the plain page's folder, like 'topics/sql/'. hash: the app address, like '#/topic/sql'. params: extra values to carry. */
export function shareUrl(page, hash, params = '') {
  const p = String(params);
  if (published()) return `${base()}${page}?s=1${p ? '&' + p : ''}`;
  return `${base()}${hash}${p ? (hash.includes('?') ? '&' : '?') + p : ''}`;
}

/** Copies url and says so on the button for a moment; if the clipboard is blocked, shows the link to copy by hand. */
export async function copyLink(url, button) {
  const label = button.textContent;
  const say = text => { button.textContent = text; setTimeout(() => { button.textContent = label; }, 1800); };
  try { await navigator.clipboard.writeText(url); say('Link copied'); }
  catch { window.prompt('Copy this link:', url); }
}
