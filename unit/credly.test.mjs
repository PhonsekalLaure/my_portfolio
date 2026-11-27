import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CREDLY_FEED_URL,
  CREDLY_PROFILE_PATH,
  CREDLY_REFRESH_SECONDS,
  fetchCredlyCertifications,
} from "../src/lib/credly.ts";

const id = "f3161014-b1fd-4b97-938b-321dd3aa9f0e";
const verificationUrl = `https://www.credly.com/badges/${id}/public_url`;
const evidence = { note: "Curated", references: [], verifiedOn: "2026-11-22" };
const gemini = {
  publication: "published",
  name: "Gemini Certification for Students (K12)",
  kind: "Certification",
  badgeImage: "/assets/credentials/gemini.png",
  verificationUrl: "https://edu.exceedlms.com/student/award/example",
  evidence,
};
function badge(overrides = {}) {
  return {
    id,
    public: true,
    state: "accepted",
    is_private_badge: false,
    earner_path: CREDLY_PROFILE_PATH,
    issued_at_date: "2026-11-21",
    expires_at_date: null,
    image_url: "https://images.credly.com/images/example/CyberOpsAssoc.png",
    issuer: { entities: [{ primary: true, entity: { name: "Cisco" } }] },
    badge_template: { name: "CyberOps Associate", type_category: null },
    ...overrides,
  };
}
function response(data, metadata = {}) {
  return Response.json({
    data,
    metadata: {
      current_page: 1,
      total_pages: 1,
      total_count: data.length,
      ...metadata,
    },
  });
}

test("adds a newly earned course, keeps Gemini, and uses the six-hour cache interval", async () => {
  const result = await fetchCredlyCertifications(
    [gemini],
    async (url, options) => {
      assert.equal(url, CREDLY_FEED_URL);
      // The outer Next cache stores only validated, complete successful syncs.
      assert.equal(options.cache, "no-store");
      assert.equal(options.headers.Accept, "application/json");
      assert.ok(options.signal instanceof AbortSignal);
      return response([badge()]);
    },
  );
  assert.equal(CREDLY_REFRESH_SECONDS, 6 * 60 * 60);
  assert.equal(result[0], gemini);
  assert.equal(result[1].name, "CyberOps Associate");
  assert.equal(result[1].issuer, "Cisco");
  assert.equal(result[1].kind, "Course completion");
  assert.equal(result[1].issuedOn, "2026-11-21");
  assert.equal(result[1].verificationUrl, verificationUrl);
  assert.equal(result[1].expiresOn, undefined);
});

test("refreshes dates while retaining curated artwork and classification without duplicates", async () => {
  const curated = {
    publication: "published",
    name: "Curated title",
    verificationUrl,
    kind: "Certification",
    badgeImage: "/assets/credentials/known.png",
    expiresOn: "2027-01-01",
    evidence,
  };
  const result = await fetchCredlyCertifications([curated, gemini], async () =>
    response([
      badge({ expires_at_date: "2031-11-21" }),
      badge({ expires_at_date: "2031-11-21" }),
    ]),
  );
  assert.equal(result.length, 2);
  assert.equal(result[1].badgeImage, curated.badgeImage);
  assert.equal(result[1].kind, "Certification");
  assert.equal(result[1].expiresOn, "2031-11-21");
});

test("recognizes an explicit certification category and preserves local draft status", async () => {
  const result = await fetchCredlyCertifications([], async () =>
    response([
      badge({
        badge_template: {
          name: "New certification",
          type_category: "Certification",
        },
      }),
    ]),
  );
  assert.equal(result[0].kind, "Certification");
  const drafts = await fetchCredlyCertifications(
    [{ ...result[0], publication: "draft" }],
    async () => response([badge()]),
  );
  assert.equal(drafts[0].publication, "draft");
});

test("excludes private, pending, revoked and removed Credly badges but retains Gemini", async () => {
  const removed = { ...gemini, verificationUrl };
  const result = await fetchCredlyCertifications([gemini, removed], async () =>
    response([
      badge({ public: false }),
      badge({ state: "pending" }),
      badge({ state: "revoked" }),
      badge({ is_private_badge: true }),
    ]),
  );
  assert.deepEqual(result, [gemini]);
});

test("an authoritative empty feed removes Credly entries while keeping other credentials", async () => {
  assert.deepEqual(
    await fetchCredlyCertifications(
      [gemini, { ...gemini, verificationUrl }],
      async () => response([]),
    ),
    [gemini],
  );
});

test("accepts a zero-page empty feed without restoring removed Credly cards", async () => {
  assert.deepEqual(
    await fetchCredlyCertifications(
      [gemini, { ...gemini, verificationUrl }],
      async () => response([], { total_pages: 0 }),
    ),
    [gemini],
  );
});

test("rejects malformed visibility and state instead of treating badges as removed", async () => {
  for (const overrides of [
    { public: undefined },
    { public: "true" },
    { state: undefined },
    { state: "" },
    { is_private_badge: "false" },
  ]) {
    await assert.rejects(
      fetchCredlyCertifications([gemini], async () =>
        response([badge(overrides)]),
      ),
    );
  }
});

test("follows pagination using only the fixed profile URL", async () => {
  const urls = [];
  const result = await fetchCredlyCertifications([gemini], async (url) => {
    urls.push(url);
    return urls.length === 1
      ? response([badge()], { total_pages: 2, total_count: 2 })
      : response([badge({ id: "17e6f4d5-0ce2-490c-8e4c-489052308187" })], {
          current_page: 2,
          total_pages: 2,
          total_count: 2,
        });
  });
  assert.equal(result.length, 3);
  assert.deepEqual(urls, [CREDLY_FEED_URL, `${CREDLY_FEED_URL}?page=2`]);
});

test("rejects HTTP, network, and malformed JSON failures so the cache retains its last success", async () => {
  for (const fetcher of [
    async () => new Response("Unavailable", { status: 503 }),
    async () => {
      throw new Error("Network unavailable");
    },
    async () => new Response("<html>Bad gateway</html>"),
    async () => Response.json({ data: [] }),
  ]) {
    await assert.rejects(fetchCredlyCertifications([gemini], fetcher));
  }
});

test("rejects incomplete/changed pagination and failed later pages without publishing partial data", async () => {
  await assert.rejects(
    fetchCredlyCertifications([], async () =>
      response([badge()], { total_count: 2 }),
    ),
  );
  for (const second of [
    () => new Response("Rate limited", { status: 429 }),
    () => response([], { current_page: 2, total_pages: 2, total_count: 3 }),
  ]) {
    let calls = 0;
    await assert.rejects(
      fetchCredlyCertifications([], async () =>
        ++calls === 1
          ? response([badge()], { total_pages: 2, total_count: 2 })
          : second(),
      ),
    );
  }
});

test("rejects unexpected owners, image hosts, missing names, and invalid dates", async () => {
  for (const overrides of [
    { earner_path: "/users/someone-else" },
    { image_url: "https://untrusted.example/badge.png" },
    { badge_template: { name: "", type_category: null } },
    { issued_at_date: "invalid" },
    { id: "not-a-badge-id" },
  ]) {
    await assert.rejects(
      fetchCredlyCertifications([], async () => response([badge(overrides)])),
    );
  }
});
