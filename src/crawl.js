import { getURLsFromHTML } from './html/links.js';
import { fetchHTML } from './http/fetch-html.js';
import { normalizeURL } from './urls/normalize.js';

export { getURLsFromHTML, normalizeURL };

export async function crawlPage(baseURL, currentURL = baseURL, pages = new Map()) {
  const { hostname } = new URL(baseURL);
  const pending = [currentURL];
  while (pending.length) {
    const current = new URL(pending.pop());
    if (current.hostname !== hostname || !['http:', 'https:'].includes(current.protocol)) continue;

    const key = normalizeURL(current);
    const count = pages.get(key) ?? 0;
    pages.set(key, count + 1);
    if (count > 0) continue;

    console.log('actively crawling', current.href);
    try {
      const page = await fetchHTML(current, hostname);
      if (!page) continue;
      const links = getURLsFromHTML(page.html, page.url);
      // Pop the first link in document order on the next iteration.
      for (let i = links.length - 1; i >= 0; i--) pending.push(links[i]);
    } catch (error) {
      console.error('failed to fetch', current.href, error.message);
    }
  }
  return pages;
}
