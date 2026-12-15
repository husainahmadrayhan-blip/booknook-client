import { auth } from "../src/lib/auth";

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@mentorlagbe.local";
  const password = process.env.ADMIN_PASSWORD;

  if (!password || password === "REPLACE_WITH_YOUR_OWN_STRONG_PASSWORD") {
    throw new Error("Set ADMIN_PASSWORD in server/.env before seeding.");
  }

  try {
    await auth.api.signUpEmail({
      body: { name: "MentorLagbe Admin", email, password, role: "admin" } as any,
    });
    console.log("Created BetterAuth admin identity.");
  } catch (error) {
    const result = await auth.api.signInEmail({ body: { email, password } });
    if ((result as any)?.error) throw error;
    console.log("BetterAuth admin identity already exists; signed in.");
  }

  const response = await fetch(
    (process.env.API_URL || "http://localhost:5000") + "/api/auth/exchange",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-auth": process.env.INTERNAL_AUTH_SECRET || "",
      },
      body: JSON.stringify({ email, name: "MentorLagbe Admin", role: "admin" }),
    },
  );

  if (!response.ok) {
    throw new Error("API admin provisioning failed: " + await response.text());
  }

  console.log("Admin identity connected to the Express API.");
}

main().catch((error) => {
  console.error("Admin seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
