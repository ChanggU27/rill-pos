import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload } from "./session";

export const requireSession = cache(async (): Promise<SessionPayload> => {
    const session = await getSession();
    if (!session) redirect("/login");
    return session;
});
