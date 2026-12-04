import "dotenv/config";
import { config } from "dotenv";
import { and, eq, lt } from "drizzle-orm";
import { db } from "../src/db";
import { user } from "../src/db/schema";

config({ path: ".env.local" });

async function main() {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const deleted = await db
    .delete(user)
    .where(and(eq(user.isDemo, true), lt(user.createdAt, cutoff)))
    .returning({ id: user.id });

  console.log(
    `Cleaned up ${deleted.length} demo user(s) created before ${cutoff.toISOString()}.`
  );
  process.exit(0);
}

main().catch((error) => {
  console.error("Failed to clean up demo users:", error);
  process.exit(1);
});
