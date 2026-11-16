import { crawlPage } from './crawl.js';

async function main(args) {
  if (args.length !== 1) {
    throw new Error(args.length ? 'Too many command line arguments' : 'No website provided');
  }
  const url = new URL(args[0]);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Supply an HTTP or HTTPS URL');
  }
  console.log('starting crawl of', url.href);
  console.log(await crawlPage(url.href));
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  console.error('Usage: npm start -- https://example.com/');
  process.exitCode = 1;
});
