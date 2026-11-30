const { evaluateRobotsTxt } = require("./index");

const wpRobots = `User-agent: *
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php
Disallow: /*?add-to-cart=*
`;

console.log("1. admin-ajax.php:", evaluateRobotsTxt(wpRobots, "Googlebot", "/wp-admin/admin-ajax.php"));
console.log("2. wp-admin/edit.php:", evaluateRobotsTxt(wpRobots, "Googlebot", "/wp-admin/edit.php"));
console.log("3. WooCommerce cart param:", evaluateRobotsTxt(wpRobots, "Googlebot", "/shop/?add-to-cart=42"));
