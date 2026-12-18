import { NextResponse } from "next/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid fields" }, { status: 422 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").replace(/\D/g, "");
  const countryCode = String(body.countryCode ?? "").trim();
  const message = String(body.message ?? "").trim();
  const topic = String(body.topic ?? "").trim();
  const source = String(body.source ?? "").trim();
  const keep_updated = Boolean(body.keepUpdated);

  if (
    name.length < 2 ||
    name.length > 120 ||
    !EMAIL.test(email) ||
    email.length > 254 ||
    phone.length < 7 ||
    phone.length > 12 ||
    (countryCode && !/^\+\d{1,4}$/.test(countryCode)) ||
    message.length > 5000 ||
    topic.length > 160 ||
    source.length > 120
  ) {
    return NextResponse.json({ error: "Invalid fields" }, { status: 422 });
  }

  const strapiUrl = (process.env.STRAPI_URL || "http://localhost:1337").replace(/\/+$/, "");
  let response;
  try {
    response = await fetch(`${strapiUrl}/api/lead-form-submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: {
          name,
          email,
          phone,
          countryCode,
          message,
          topic,
          source,
          keep_updated,
        },
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Lead submission could not reach Strapi:", error.message);
    return NextResponse.json({ error: "Unable to save enquiry" }, { status: 502 });
  }

  if (!response.ok) {
    console.error("Strapi rejected lead submission:", response.status);
    return NextResponse.json({ error: "Unable to save enquiry" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}