const assert = require("assert");
const { evaluateRobotsTxt } = require("./index");

// 1. User-agent group selection & 2. Case sensitivity
const uaRobots = `User-agent: *
Disallow: /

User-agent: Googlebot
Allow: /blog/
Disallow: /private/
`;
assert.strictEqual(evaluateRobotsTxt(uaRobots, "googlebot", "/blog/post").allowed, true);
assert.strictEqual(evaluateRobotsTxt(uaRobots, "GOOGLEBOT", "/private/secret").allowed, false);
assert.strictEqual(evaluateRobotsTxt(uaRobots, "Bingbot", "/blog/post").allowed, false);

// 3. Multiple matching groups merged for same user-agent
const multiGroupRobots = `User-agent: Googlebot
Disallow: /a/

User-agent: Googlebot
Disallow: /b/
`;
assert.strictEqual(evaluateRobotsTxt(multiGroupRobots, "Googlebot", "/a/1").allowed, false);
assert.strictEqual(evaluateRobotsTxt(multiGroupRobots, "Googlebot", "/b/2").allowed, false);
assert.strictEqual(evaluateRobotsTxt(multiGroupRobots, "Googlebot", "/c/3").allowed, true);

// 4. Longest-match precedence & 5. Equal-length Allow vs Disallow
const precRobots = `User-agent: *
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php
Disallow: /same
Allow: /same
`;
assert.strictEqual(evaluateRobotsTxt(precRobots, "Googlebot", "/wp-admin/admin-ajax.php").allowed, true);
assert.strictEqual(evaluateRobotsTxt(precRobots, "Googlebot", "/wp-admin/edit.php").allowed, false);
assert.strictEqual(evaluateRobotsTxt(precRobots, "Googlebot", "/same").allowed, true);

// 6. Wildcards (*) & 7. End-anchor ($) & 8. Query strings
const wildRobots = `User-agent: *
Disallow: /*?add-to-cart=*
Disallow: /*.pdf$
Allow: /docs/guide.pdf$
`;
assert.strictEqual(evaluateRobotsTxt(wildRobots, "Googlebot", "/shop/?add-to-cart=99").allowed, false);
assert.strictEqual(evaluateRobotsTxt(wildRobots, "Googlebot", "/files/report.pdf").allowed, false);
assert.strictEqual(evaluateRobotsTxt(wildRobots, "Googlebot", "/files/report.pdf?v=2").allowed, true);
assert.strictEqual(evaluateRobotsTxt(wildRobots, "Googlebot", "/docs/guide.pdf").allowed, true);

// 9. Percent encoding & 10. Unicode handling
const encRobots = `User-agent: *
Disallow: /caf%C3%A9/
Disallow: /naïve/
`;
assert.strictEqual(evaluateRobotsTxt(encRobots, "Googlebot", "/caf%C3%A9/menu").allowed, false);
assert.strictEqual(evaluateRobotsTxt(encRobots, "Googlebot", "/na%C3%AFve/page").allowed, false);

// 11. Empty rules & 12. Malformed input
const emptyAndMalformed = `User-agent: *
Disallow:
MalformedLineWithoutColon
User-agent:
`;
assert.strictEqual(evaluateRobotsTxt(emptyAndMalformed, "Googlebot", "/anything").allowed, true);
assert.strictEqual(evaluateRobotsTxt(null, null, null).allowed, true);

console.log("All 14 RFC 9309 unit tests passed!");
