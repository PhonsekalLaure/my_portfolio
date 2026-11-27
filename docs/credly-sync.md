# Automatic Credly sync

The homepage imports accepted, public badges from Ronn Saimund Rosarito's
[public Credly feed](https://www.credly.com/users/ronn-saimund-rosarito.cf6f6db4/badges.json).
No API key or sign-in is required. The feed is undocumented and may change.

## Refresh and failure handling

The validated feed and rendered homepage revalidate every **21,600 seconds
(six hours)** using Next.js server caching and incremental static regeneration.
Revalidation is triggered by the next visit after expiry, rather than a scheduled
background job. A visit may receive the previous cached page while regeneration
finishes. Existing open tabs update when reloaded.

Only complete, validated syncs enter the data cache. Failed requests, invalid
responses, and failed pagination throw so Next retains the last successful cached
sync. If no cached sync exists, the curated entries in
`src/content/certifications.ts` provide a fallback. The homepage retries on its
next revalidation. Requests time out after ten seconds per page, and failures are
logged on the server. A successful empty feed removes Credly cards, while local
credentials remain.

## Cards and content

- The existing card component and styles are unchanged.
- Gemini and other credentials outside Credly stay in the curated list.
- Existing Credly cards retain their local artwork, classification, and draft
  status. Their titles, issuers, dates, and expiry come from the feed.
- New badges use Credly artwork. New badges are called certifications only when
  the feed explicitly identifies that category; otherwise they appear under
  completed courses and training. Add a curated entry with the same verification
  URL to override classification or artwork.
- A successful sync removes badges no longer present/public/accepted on Credly.
- The sync follows all pages and deduplicates by badge verification URL.

### Curated labels for the November 2026 badges

Credly omits the category for both new badges. Their curated entries preserve
these labels during every sync and also provide a fallback if no cached sync is
available:

- **CCST Cybersecurity (Cisco): Certification.**
- **Network Security Support Technician (Certiport): Supplementary credential.**
  This My Pathway credential recognizes earning both CCST Networking and CCST
  Cybersecurity. It does not represent an additional exam or a completed course.

Both cards appear in the main credential grid using the existing card design.
Gemini remains a separate certification. Dates and verification links follow the
public Credly records, including the supplementary credential's November 26
issue date.

## Verification and deployment

Run `npm run test:credly`, `npm run lint`, `npm run build`, and the credential
Playwright check (`npm run test:e2e -- --grep "supplied profile links"`).
The production build should show a six-hour revalidation interval for `/`.

Deploy the changes to activate the sync on the public portfolio. The hosting
platform must support Next.js server rendering/ISR and outbound HTTPS to
`www.credly.com` and `images.credly.com`; static export does not run refreshes.
