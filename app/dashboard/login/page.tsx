"use client";

import { useActionState } from "react";
import { login } from "../actions";
import css from "../dashboard.module.css";

export default function Login() {
  const [error, action, busy] = useActionState(login, "");
  return (
    <main className={css.login}>
      <form action={action}>
        <h1>GreenPrint dashboard</h1>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <p role="alert">{error}</p>
        <button disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      </form>
    </main>
  );
}
