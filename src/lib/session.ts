import { headers } from "next/headers";
import { auth, type Session } from "@/lib/auth";

/** Returns the authenticated Better Auth session on the server, or null. */
export async function getServerSession(): Promise<Session | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session ?? null;
}
