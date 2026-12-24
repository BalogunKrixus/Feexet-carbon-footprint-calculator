"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { signIn, signOut } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { allow, caller } from "@/lib/server/limit";
import { sha256 } from "@/lib/server/crypto";

const Login = z.object({ email: z.string().trim().toLowerCase().min(3).max(200), password: z.string().min(1).max(200) });

export async function login(_: string, form: FormData): Promise<string> {
  const d = Login.safeParse({ email: form.get("email"), password: form.get("password") }), db = await getDb();
  if (!db) return "The database is not set up yet.";
  if (!d.success) return "Enter your email and password.";
  const under = [await allow(db, "login", sha256(d.data.email).slice(0, 32), 10, 15), await allow(db, "login-from", caller(await headers()), 50, 15)];
  if (under.includes(false)) return "Too many tries. Wait 15 minutes and try again.";
  if (!(await signIn(db, d.data.email, d.data.password))) return "That email and password don’t match.";
  redirect("/dashboard");
}
export async function logout() { await signOut(); redirect("/dashboard/login"); }
