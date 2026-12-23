"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  checkPassword,
  isValidSession,
  sessionToken,
} from "@/lib/auth";
import { deleteReport, markAllRead, setRead, setStarred } from "@/lib/reports";

async function requireSession() {
  const jar = await cookies();
  if (!(await isValidSession(jar.get(SESSION_COOKIE)?.value))) throw new Error("Unauthorized");
}

export async function login(_prev: string | null, form: FormData) {
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "/");
  if (!checkPassword(password)) return "Wrong password.";
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function toggleStar(id: string, starred: boolean) {
  await requireSession();
  await setStarred(id, starred);
  revalidatePath("/", "layout");
}

export async function toggleRead(id: string, read: boolean) {
  await requireSession();
  await setRead(id, read);
  revalidatePath("/", "layout");
}

export async function markRead(id: string) {
  await requireSession();
  await setRead(id, true);
}

export async function readAll(task?: string) {
  await requireSession();
  await markAllRead(task);
  revalidatePath("/", "layout");
}

export async function removeReport(id: string) {
  await requireSession();
  await deleteReport(id);
  revalidatePath("/", "layout");
  redirect("/");
}
