import "server-only";
import { unstable_cache } from "next/cache";
import { certifications } from "./certifications";
import {
  CREDLY_FEED_URL,
  CREDLY_REFRESH_SECONDS,
  fetchCredlyCertifications,
} from "../lib/credly";

// This app uses Next's caching model without Cache Components. Cache only a
// complete, validated sync; failed refreshes retain the previous successful data.
const getCachedCertifications = unstable_cache(
  () => fetchCredlyCertifications(certifications),
  ["credly-certifications-v1", CREDLY_FEED_URL, JSON.stringify(certifications)],
  { revalidate: CREDLY_REFRESH_SECONDS },
);

export async function getSyncedCertifications() {
  try {
    return await getCachedCertifications();
  } catch (error) {
    // Cold builds/instances still render all curated cards if Credly is down.
    console.warn(
      "Credly sync unavailable; using curated certifications.",
      error,
    );
    return certifications;
  }
}
