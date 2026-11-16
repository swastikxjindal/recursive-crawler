import { JSDOM } from 'jsdom';

export function getURLsFromHTML(html, pageURL) {
  const document = JSDOM.fragment(html);
  const links = [];
  for (const anchor of document.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href').trim();
    try {
      const url = href.startsWith('/') ? new URL(href, pageURL) : new URL(href);
      if (['http:', 'https:'].includes(url.protocol)) links.push(url.href);
    } catch {
      // Ignore malformed links and bare relative paths, as in the original CLI.
    }
  }
  return links;
}
