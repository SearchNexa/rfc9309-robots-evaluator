/**
 * RFC 9309 Robots.txt Longest-Match Evaluator (MIT License)
 * Extracted from SearchNexa's browser-side SEO tools (https://getsearchnexa.com/tools/robots-txt-tester)
 */
function normalizeTestPath(rawPath) {
  if (typeof rawPath !== "string" || !rawPath.trim()) return "/";
  const trimmed = rawPath.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      return `${u.pathname}${u.search}` || "/";
    } catch {
      return "/";
    }
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function normalizePattern(pattern) {
  // Encode non-ASCII / Unicode characters to UTF-8 percent-encoding without double-encoding existing %XX
  try {
    return encodeURI(decodeURI(pattern)).replace(/%2A/gi, "*").replace(/%24/gi, "$");
  } catch {
    return pattern;
  }
}

function matchPattern(pattern, path) {
  if (!pattern) return -1;
  const normPattern = normalizePattern(pattern);
  const hasEnd = normPattern.endsWith("$");
  const core = hasEnd ? normPattern.slice(0, -1) : normPattern;
  const escaped = core.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  try {
    const regex = new RegExp(`^${escaped}${hasEnd ? "$" : ""}`);
    return regex.test(path) ? normPattern.length : -1;
  } catch {
    return -1;
  }
}

function evaluateRobotsTxt(robotsTxt, userAgent, rawPath) {
  if (typeof robotsTxt !== "string") {
    return { allowed: true, winningRule: null, matchedGroups: 0 };
  }
  const path = normalizeTestPath(rawPath);
  const lines = robotsTxt.split(/\r?\n/);
  const groups = [];
  let current = null;
  let seenRule = false;

  for (const raw of lines) {
    const clean = raw.split("#")[0].trim();
    if (!clean) continue;
    const idx = clean.indexOf(":");
    if (idx === -1) continue;
    const key = clean.slice(0, idx).trim().toLowerCase();
    const val = clean.slice(idx + 1).trim();

    if (key === "user-agent") {
      if (!val) continue;
      if (!current || seenRule) {
        current = { agents: [val.toLowerCase()], rules: [] };
        groups.push(current);
        seenRule = false;
      } else {
        current.agents.push(val.toLowerCase());
      }
    } else if ((key === "allow" || key === "disallow") && current) {
      seenRule = true;
      current.rules.push({ directive: key === "allow" ? "Allow" : "Disallow", pattern: val });
    }
  }

  const target = (typeof userAgent === "string" && userAgent.trim() ? userAgent : "*").trim().toLowerCase();

  // RFC 9309 Section 2.2.1: Collect ALL groups matching the most specific user-agent token
  let bestScore = -1;
  let matchingGroups = [];

  for (const g of groups) {
    let groupBest = -1;
    for (const a of g.agents) {
      if (a === target) {
        groupBest = Math.max(groupBest, 1000 + a.length);
      } else if (a !== "*" && target.startsWith(a)) {
        groupBest = Math.max(groupBest, a.length);
      } else if (a === "*") {
        groupBest = Math.max(groupBest, 0);
      }
    }
    if (groupBest > bestScore) {
      bestScore = groupBest;
      matchingGroups = [g];
    } else if (groupBest === bestScore && groupBest >= 0) {
      matchingGroups.push(g);
    }
  }

  let winner = null;
  for (const g of matchingGroups) {
    for (const r of g.rules) {
      if (r.directive === "Disallow" && r.pattern === "") continue;
      const len = matchPattern(r.pattern, path);
      if (len >= 0 && (!winner || len > winner.len || (len === winner.len && r.directive === "Allow"))) {
        winner = { directive: r.directive, pattern: r.pattern, len };
      }
    }
  }

  return {
    allowed: winner ? winner.directive === "Allow" : true,
    winningRule: winner,
    matchedGroups: matchingGroups.length,
  };
}

module.exports = { evaluateRobotsTxt, matchPattern, normalizeTestPath };
