import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { auth } from "../src/lib/auth";

const name = process.env.TUTOR_NAME || "Nusrat Jahan";
const email = (process.env.TUTOR_EMAIL || "tutor1@mentorlagbe.local").trim().toLowerCase();
const generatedPassword = !process.env.TUTOR_PASSWORD;
const password = process.env.TUTOR_PASSWORD || randomBytes(24).toString("base64url");

function persistLocalCredential(key: string, value: string) {
  const envPath = resolve(process.cwd(), ".env.local");
  const current = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  const line = key + "=" + value;
  const pattern = new RegExp("^" + key + "=.*$", "m");
  const next = pattern.test(current)
    ? current.replace(pattern, line)
    : current.replace(/\s*$/, "") + (current.trim() ? "\n" : "") + line + "\n";
  writeFileSync(envPath, next, { encoding: "utf8", mode: 0o600 });
}

async function main() {
  if (!email.includes("@") || password.length < 12) {
    throw new Error("Use a valid TUTOR_EMAIL and a password of at least 12 characters.");
  }

  if (generatedPassword) {
    persistLocalCredential("TUTOR_EMAIL", email);
    persistLocalCredential("TUTOR_PASSWORD", password);
  }

  let tutor: any;
  try {
    const created = await auth.api.signUpEmail({
      body: { name, email, password, role: "tutor" } as any,
    });
    tutor = created.user;
    console.log("Created BetterAuth Tutor identity.");
  } catch {
    const existing = await auth.api.signInEmail({ body: { email, password } });
    if ((existing as any)?.error || !existing.user) {
      throw new Error(
        "Tutor account already exists but could not be signed in. Set the existing TUTOR_PASSWORD in client/.env.local and rerun.",
      );
    }
    tutor = existing.user;
    console.log("BetterAuth Tutor identity already exists; signed in.");
  }

  if (tutor?.role && tutor.role !== "tutor") {
    throw new Error("The selected TUTOR_EMAIL belongs to a non-Tutor account.");
  }

  const apiUrl = (process.env.API_URL || "http://localhost:5000").replace(/\/$/, "");
  const exchange = await fetch(apiUrl + "/api/auth/exchange", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-internal-auth": process.env.INTERNAL_AUTH_SECRET || "",
    },
    body: JSON.stringify({ email, name, role: "tutor" }),
  });

  if (!exchange.ok) {
    throw new Error("API Tutor provisioning failed: " + await exchange.text());
  }

  const session = await exchange.json() as { token: string; user: { role: string } };
  if (!session.token || session.user?.role !== "tutor") {
    throw new Error("The API did not return a Tutor session.");
  }

  const listingsResponse = await fetch(apiUrl + "/api/tutor/tuitions", {
    headers: { Authorization: "Bearer " + session.token },
  });
  const listings = listingsResponse.ok ? await listingsResponse.json() : [];
  const listingCount = Array.isArray(listings) ? listings.length : 0;

  console.log("Tutor demo account is ready.");
  console.log("Tutor email: " + email);
  console.log("Tutor password: " + password);
  console.log("Tutor-owned seeded listings: " + listingCount);
  if (generatedPassword) {
    console.log("The generated password was saved in client/.env.local (git-ignored).");
  }
}

main().catch((error) => {
  console.error("Tutor seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
