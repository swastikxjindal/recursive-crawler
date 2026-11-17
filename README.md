# Recursive Crawler for Node.js

A JavaScript port of [kulvirdotgg/recursive-crawler](https://github.com/kulvirdotgg/recursive-crawler) at commit `1a7467b`. It follows hyperlinks depth-first on the starting hostname and prints the number of times each page was encountered.

## Run

Install Node.js 22 or newer with npm. Extract the ZIP, open a terminal in its parent directory, and run:

```sh
cd recursive-crawler
npm ci
npm test
npm start -- https://example.com/
```

Replace the example URL with your starting page. To run directly with Node after installing dependencies, use `node src/index.js https://example.com/`.

## Read the output

Each first visit prints an “actively crawling” line. The final Map contains hostname-and-path keys and counts. For example, if the seed links to the same new page twice, that page has count 2 and is fetched once. The seed starts at 1. Counts include encountered pages that returned errors or non-HTML content. Scheme, port, query, fragment and one trailing slash are ignored in the key. Subdomains count as different hostnames.

The crawler reads anchor links from the returned HTML. It accepts absolute HTTP(S) URLs and slash-prefixed links. Bare relative links such as `about.html` are skipped, matching the upstream tests. The port resolves slash-prefixed links against the page URL, checks redirect destinations against the starting hostname, and skips parsing non-HTML responses. Redirect destinations do not add separate entries unless linked directly.

## Project layout

| File | Responsibility |
| --- | --- |
| src/index.js | CLI argument handling and final report |
| src/crawl.js | Traversal, visited-page counts and public exports |
| src/http/fetch-html.js | Requests, redirects, timeouts and content-type checks |
| src/html/links.js | Anchor extraction with jsdom |
| src/urls/normalize.js | Stable keys for deduplication and counting |
| test/ | Upstream URL and HTML cases plus a local HTTP crawl test |
