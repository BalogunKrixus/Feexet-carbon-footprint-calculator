"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState } from "react";
import { Stage } from "@/components/guide/Stage";
import { login } from "../actions";
import css from "../dashboard.module.css";

export default function Login() {
  const [error, action, busy] = useActionState(login, "");
  return (
    <main className={css.login} data-place="market">
      <Stage place="market" act={{ pose: error ? "think" : "wave" }} results label="Patsy, the GreenPrint guide" />
      <img src="/logo.svg" alt="GreenPrint" className={css.loginLogo} />
      <form action={action}>
        <h1>Welcome back</h1><p>Sign in to see what people are telling us.</p>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <p role="alert">{error}</p>
        <button className={css.btn} disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      </form>
    </main>
  );
}
