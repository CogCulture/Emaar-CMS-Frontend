import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

const CONTENT_CACHE_TAG = "strapi-content";

export async function POST(request) {
  const expectedSecret = process.env.STRAPI_REVALIDATE_SECRET;
  if (!expectedSecret) {
    console.error("STRAPI_REVALIDATE_SECRET is not configured");
    return NextResponse.json(
      { error: "Revalidation is not configured" },
      { status: 500 }
    );
  }

  const providedSecret = request.headers.get("x-strapi-revalidate-secret");
  const expected = Buffer.from(expectedSecret);
  const provided = Buffer.from(providedSecret || "");
  if (
    !providedSecret ||
    expected.length !== provided.length ||
    !timingSafeEqual(expected, provided)
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true });
}
