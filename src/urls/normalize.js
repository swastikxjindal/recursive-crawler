export function normalizeURL(value) {
  const { hostname, pathname } = new URL(value);
  return (hostname + pathname).replace(/\/$/, '');
}
