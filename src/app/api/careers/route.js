import { NextResponse } from "next/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = 5 * 1024 * 1024;
const TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
// Some browsers/OSes send .doc/.docx as octet-stream or with no type at all.
const EXT = /\.(pdf|docx?)$/i;

export async function POST(req) {
  let fd;
  try { fd = await req.formData(); } catch { return NextResponse.json({ error: "Invalid form" }, { status: 400 }); }

  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();
  const phone = String(fd.get("phone") ?? "").replace(/\D/g, "");
  const country_code = String(fd.get("countryCode") ?? fd.get("country_code") ?? "+91").trim();
  const department = String(fd.get("department") ?? "").trim();
  const location = String(fd.get("location") ?? "").trim();
  const experience = String(fd.get("experience") ?? "").trim();
  const cover_note = String(fd.get("message") ?? fd.get("cover_note") ?? "").trim();
  const resume = fd.get("resume");

  if (
    name.length < 2 || name.length > 120 ||
    !EMAIL.test(email) || email.length > 254 ||
    phone.length < 7 || phone.length > 12 ||
    country_code.length > 12 ||
    department.length > 120 || location.length > 120 || experience.length > 120 ||
    cover_note.length > 5000
  ) {
    return NextResponse.json({ error: "Invalid fields" }, { status: 422 });
  }

  const validType =
    TYPES.includes(resume?.type) ||
    ((!resume?.type || resume.type === "application/octet-stream") && EXT.test(resume?.name || ""));
  if (!resume || typeof resume === "string" || resume.size === 0 || resume.size > MAX || !validType) {
    return NextResponse.json({ error: "Invalid resume" }, { status: 422 });
  }

  const fileName = resume.name || "resume.pdf";
  // Strapi v4 multipart create: entry JSON in "data", media in "files.<field>".
  const body = new FormData();
  body.append(
    "data",
    JSON.stringify({
      name,
      email,
      country_code,
      phone,
      department,
      location,
      experience,
      cover_note,
      resume_filename: fileName,
    })
  );
  body.append("files.resume_file", resume, fileName);

  const headers = {};
  if (process.env.STRAPI_API_TOKEN) headers.Authorization = `Bearer ${process.env.STRAPI_API_TOKEN}`;

  const strapiUrl = (process.env.STRAPI_URL || "http://localhost:1337").replace(/\/+$/, "");
  try {
    const res = await fetch(`${strapiUrl}/api/career-applications`, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("Strapi rejected career application:", res.status, detail.slice(0, 500));
      return NextResponse.json({ error: "Unable to save application" }, { status: 502 });
    }
    const json = await res.json().catch(() => ({}));
    return NextResponse.json({ ok: true, id: json?.data?.id ?? null });
  } catch (err) {
    console.error("Career submission could not reach Strapi:", err.message);
    return NextResponse.json({ error: "Unable to save application" }, { status: 502 });
  }
}
