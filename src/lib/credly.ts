import type { Certification } from "../content/types";

export const CREDLY_PROFILE_PATH = "/users/ronn-saimund-rosarito.cf6f6db4";
export const CREDLY_FEED_URL = `https://www.credly.com${CREDLY_PROFILE_PATH}/badges.json`;
export const CREDLY_REFRESH_SECONDS = 21_600;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid Credly response object");
  }
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Missing Credly badge field");
  }
  return value;
}

function date(value: unknown): string {
  const result = text(value);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(result) ||
    !Number.isFinite(Date.parse(result))
  ) {
    throw new Error("Invalid Credly badge date");
  }
  return result;
}

export function isCredlyCertification(certificate: Certification): boolean {
  return /^https:\/\/www\.credly\.com\/badges\//.test(
    certificate.verificationUrl ?? "",
  );
}

function toCertification(
  badge: Record<string, unknown>,
  local: Certification[],
): Certification {
  const id = text(badge.id);
  if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) {
    throw new Error("Invalid Credly badge ID");
  }
  const verificationUrl = `https://www.credly.com/badges/${id}/public_url`;
  const existing = local.find(
    (item) => item.verificationUrl === verificationUrl,
  );
  const template = record(badge.badge_template);
  const issuedOn = date(badge.issued_at_date);
  const image = new URL(text(badge.image_url));
  if (
    image.origin !== "https://images.credly.com" ||
    !image.pathname.startsWith("/images/") ||
    image.search ||
    image.hash ||
    image.username ||
    image.password
  ) {
    throw new Error("Unexpected Credly badge image URL");
  }
  const issuer = record(badge.issuer);
  if (!Array.isArray(issuer.entities)) throw new Error("Missing Credly issuer");
  const entities = issuer.entities.map(record);
  const entity = record(
    (entities.find((item) => item.primary === true) ?? entities[0])?.entity,
  );

  return {
    publication: existing?.publication ?? "published",
    name: text(template.name),
    issuer: text(entity.name),
    issuedOn,
    year: issuedOn.slice(0, 4),
    expiresOn:
      badge.expires_at_date == null ? undefined : date(badge.expires_at_date),
    badgeImage: existing?.badgeImage ?? image.href,
    verificationUrl,
    // Some Cisco course badges have no category. Keep curated classifications;
    // only call a new badge a certification when Credly explicitly says so.
    kind:
      existing?.kind ??
      (template.type_category === "Certification"
        ? "Certification"
        : "Course completion"),
    evidence: {
      note: "Synced from the earner's accepted, public Credly badges.",
      references: [verificationUrl, CREDLY_FEED_URL],
      verifiedOn: new Date().toISOString().slice(0, 10),
    },
  };
}

/** Throw on an incomplete/invalid sync so it cannot replace a successful cache. */
export async function fetchCredlyCertifications(
  local: Certification[],
  fetcher: typeof fetch = fetch,
): Promise<Certification[]> {
  const badges = new Map<string, Certification>();
  let totalPages = 1;
  let totalCount = 0;
  let received = 0;

  for (let page = 1; page <= totalPages; page++) {
    const url =
      page === 1 ? CREDLY_FEED_URL : `${CREDLY_FEED_URL}?page=${page}`;
    const response = await fetcher(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok)
      throw new Error(`Credly returned HTTP ${response.status}`);
    const payload = record(await response.json());
    const metadata = record(payload.metadata);
    if (
      !Array.isArray(payload.data) ||
      metadata.current_page !== page ||
      !Number.isInteger(metadata.total_pages) ||
      Number(metadata.total_pages) < 0 ||
      Number(metadata.total_pages) > 100 ||
      !Number.isInteger(metadata.total_count) ||
      Number(metadata.total_count) < 0
    ) {
      throw new Error("Invalid Credly pagination");
    }
    if (
      metadata.total_pages === 0 &&
      (page !== 1 || metadata.total_count !== 0 || payload.data.length !== 0)
    ) {
      throw new Error("Invalid empty Credly feed");
    }
    if (
      page > 1 &&
      (metadata.total_pages !== totalPages ||
        metadata.total_count !== totalCount)
    ) {
      throw new Error("Credly badges changed during pagination; retry later");
    }
    totalPages = Number(metadata.total_pages);
    totalCount = Number(metadata.total_count);
    received += payload.data.length;
    for (const value of payload.data) {
      const badge = record(value);
      if (
        typeof badge.public !== "boolean" ||
        typeof badge.state !== "string" ||
        !badge.state.trim() ||
        (badge.is_private_badge !== undefined &&
          typeof badge.is_private_badge !== "boolean")
      ) {
        throw new Error("Invalid Credly badge visibility or state");
      }
      if (
        badge.public !== true ||
        badge.state !== "accepted" ||
        badge.is_private_badge === true
      )
        continue;
      if (badge.earner_path !== CREDLY_PROFILE_PATH) {
        throw new Error("Unexpected Credly badge owner");
      }
      const certificate = toCertification(badge, local);
      badges.set(certificate.verificationUrl!, certificate);
    }
  }
  if (received !== totalCount) throw new Error("Incomplete Credly badge feed");

  // The successful feed is authoritative for Credly, including removed/private
  // badges. Independently maintained credentials, such as Gemini, stay intact.
  return [
    ...local.filter((item) => !isCredlyCertification(item)),
    ...badges.values(),
  ];
}
