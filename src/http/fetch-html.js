const redirectStatuses = new Set([301, 302, 303, 307, 308]);

export async function fetchHTML(start, hostname) {
  let url = new URL(start);
  const signal = AbortSignal.timeout(30000);
  for (let redirects = 0; redirects <= 20; redirects++) {
    const response = await fetch(url, { redirect: 'manual', signal });
    const location = response.headers.get('location');
    if (redirectStatuses.has(response.status) && location !== null) {
      await response.body?.cancel();
      url = new URL(location, url);
      if (url.hostname !== hostname || !['http:', 'https:'].includes(url.protocol)) {
        return null;
      }
      continue;
    }

    const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if (!response.ok || type !== 'text/html') {
      await response.body?.cancel();
      console.error('Skipping', url.href, response.status, type ?? '(unknown content type)');
      return null;
    }
    return { html: await response.text(), url: url.href };
  }
  throw new Error('Too many redirects');
}
