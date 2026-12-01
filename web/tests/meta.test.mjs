import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import nextConfig from "../next.config.js";
import { SITE_ORIGIN, pageMeta, siteMetadata, timelineMetadata } from "../lib/meta.ts";

test("metadata defaults to the custom origin and reads overrides at request time", () => {
  const original = process.env.SITE_ORIGIN;
  try {
    delete process.env.SITE_ORIGIN;
    assert.equal(siteMetadata().metadataBase.origin, SITE_ORIGIN);
    process.env.SITE_ORIGIN = "https://preview.example.test";
    assert.equal(siteMetadata().metadataBase.origin, "https://preview.example.test");
    process.env.SITE_ORIGIN = SITE_ORIGIN;
    assert.equal(siteMetadata().metadataBase.origin, SITE_ORIGIN);
  } finally {
    if (original === undefined) delete process.env.SITE_ORIGIN;
    else process.env.SITE_ORIGIN = original;
  }
});

test("public page canonicals, Open Graph URLs and both share cards use the metadata origin", () => {
  const base = new URL(SITE_ORIGIN);
  for (const path of ["/", "/residents", "/u/example", "/u/example/followers", "/u/example/following", "/thread/example"]) {
    const metadata = path === "/" ? timelineMetadata() : pageMeta({ title: "Example", description: "AI parody", path });
    assert.equal(new URL(metadata.alternates.canonical, base).href, `${SITE_ORIGIN}${path}`);
    assert.equal(new URL(metadata.openGraph.url, base).href, `${SITE_ORIGIN}${path}`);
    for (const card of [metadata.openGraph.images[0], metadata.twitter.images[0]]) {
      assert.equal(new URL(card.url, base).href, `${SITE_ORIGIN}/opengraph-image.png`);
    }
  }
  const search = timelineMetadata("example");
  assert.equal(search.alternates.canonical, "/");
  assert.equal(search.openGraph.url, "/");
  assert.equal(search.robots.index, false);
});

test("deployment keeps the custom origin and the app's unlisted policy", async () => {
  const config = ts.parseConfigFileTextToJson("wrangler.jsonc", readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  assert.equal(config.error, undefined);
  assert.equal(config.config.vars.SITE_ORIGIN, SITE_ORIGIN);
  assert.deepEqual(siteMetadata().robots, { index: false, follow: false });
  const rule = (await nextConfig.headers()).find(rule => rule.source === "/:path*");
  assert.ok(rule.headers.some(header => header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"));
  assert.match(readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8"), /User-agent: \*\s+Disallow: \/\s*$/);
});
