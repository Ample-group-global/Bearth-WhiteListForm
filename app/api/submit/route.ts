import crypto from "crypto";
import { NextResponse } from "next/server";

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
const ADMIN_SECRET = process.env.ADMIN_SECRET ?? "";
const ADMIN_ADDRESS = (process.env.ADMIN_ADDRESS ?? "").toLowerCase();

const TTL_MS = 24 * 60 * 60 * 1000;

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/=+$/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function mintAdminSession(): string {
  if (!ADMIN_SECRET || !ADMIN_ADDRESS) {
    throw new Error("Admin credentials not configured");
  }
  const payload = JSON.stringify({
    address: ADMIN_ADDRESS,
    exp: Date.now() + TTL_MS,
  });
  const data = b64url(Buffer.from(payload, "utf8"));
  const sig = b64url(
    crypto.createHmac("sha256", ADMIN_SECRET).update(data).digest()
  );
  return `${data}.${sig}`;
}

export async function POST(request: Request) {
  if (!API_BASE) {
    return NextResponse.json({ error: "API not configured" }, { status: 500 });
  }

  let body: { name?: string; address?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = (body.name ?? "").trim().slice(0, 80);
  const address = (body.address ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  if (!ADDR_RE.test(address)) {
    return NextResponse.json({ error: "Invalid wallet address" }, { status: 400 });
  }

  let token: string;
  try {
    token = mintAdminSession();
  } catch {
    return NextResponse.json({ error: "Server auth misconfigured" }, { status: 500 });
  }

  // Check if already on list (best-effort, non-fatal)
  let alreadyOnList = false;
  try {
    const proofRes = await fetch(
      `${API_BASE}/api/proof?address=${encodeURIComponent(address)}`,
      { headers: { cookie: `admin_session=${token}` }, cache: "no-store" }
    );
    if (proofRes.ok) {
      const data = await proofRes.json();
      alreadyOnList = Boolean(data?.is_whitelisted ?? data?.isWhitelisted);
    }
  } catch {
    // ignore
  }

  // POST to /api/whitelist/add (additive) with admin cookie
  const res = await fetch(`${API_BASE}/api/whitelist/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: `admin_session=${token}`,
    },
    body: JSON.stringify({ addresses: [address], action: "add" }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return NextResponse.json(
      { error: `Backend rejected submission (${res.status}): ${text.slice(0, 200)}` },
      { status: 502 }
    );
  }

  const result = await res.json().catch(() => ({}));

  // Verify on-chain proof to confirm inclusion (transaction-status feedback)
  let merkleRoot: string | undefined;
  let proofLength: number | undefined;
  try {
    const verifyRes = await fetch(
      `${API_BASE}/api/proof?address=${encodeURIComponent(address)}`,
      { headers: { cookie: `admin_session=${token}` }, cache: "no-store" }
    );
    if (verifyRes.ok) {
      const v = await verifyRes.json();
      merkleRoot = v?.root;
      proofLength = Array.isArray(v?.proof) ? v.proof.length : undefined;
    }
  } catch {
    // non-fatal
  }

  // Log submission so admin can retrieve from Vercel function logs.
  // Format chosen to be greppable: `[whitelist-signup] name="…" address=0x… already=… root=0x…`
  console.log(
    `[whitelist-signup] name=${JSON.stringify(name)} address=${address} already=${alreadyOnList} root=${merkleRoot ?? ""}`
  );

  return NextResponse.json({
    ok: true,
    alreadyOnList,
    added: result?.added ?? 0,
    count: result?.count ?? null,
    merkleRoot,
    proofLength,
  });
}
