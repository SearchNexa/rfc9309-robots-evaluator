# rfc9309-robots-evaluator

Lightweight, zero-dependency `robots.txt` longest-match evaluator in JavaScript, extracted from [SearchNexa's Browser-Based Robots.txt Tester](https://getsearchnexa.com/tools/robots-txt-tester) (MIT License).

## Supported Functionality (RFC 9309)
- Case-insensitive `User-agent` matching and most-specific token selection
- Merging multiple groups matching the same `User-agent`
- Longest-match precedence (`Allow` wins equal-length ties)
- Wildcard (`*`) and end-of-URL (`$`) pattern matching
- Query strings, percent-encoded paths, and UTF-8 Unicode normalization
- Empty `Disallow:` (allow-all) and graceful handling of malformed lines

## Installation & Local Usage
```bash
git clone https://github.com/SearchNexa/rfc9309-robots-evaluator.git
cd rfc9309-robots-evaluator
npm test
npm run example
```

## JavaScript API
```js
const { evaluateRobotsTxt } = require("./index");

const result = evaluateRobotsTxt(
  "User-agent: *\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php",
  "Googlebot",
  "/wp-admin/admin-ajax.php"
);
// => { allowed: true, winningRule: { directive: 'Allow', pattern: '/wp-admin/admin-ajax.php', len: 24 }, matchedGroups: 1 }
```

## Known Limitations
- Does **not** fetch remote `robots.txt` files over HTTP.
- Does **not** evaluate `X-Robots-Tag` HTTP headers or `<meta name="robots">` tags.
- Ignores non-standard `Crawl-delay` and `Sitemap` directives during path evaluation.
- Passing the included 14 unit tests does not constitute exhaustive compliance with every edge case of RFC 9309.

## References
- [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html)
- [SearchNexa Official Website](https://getsearchnexa.com)
- [Browser-Based Robots.txt Tester](https://getsearchnexa.com/tools/robots-txt-tester)

## Contributing & License
Issues and pull requests are welcome at [GitHub Issues](https://github.com/SearchNexa/rfc9309-robots-evaluator/issues). Released under the [MIT License](LICENSE).
