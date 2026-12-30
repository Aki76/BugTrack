import React from "react";
import { Link, useLocation } from "react-router-dom";
import ThemePicker from "../components/ThemePicker.jsx";
import { Logo } from "../components/Common.jsx";

export default function AuthPage({ demo, busy, onDemo, onSubmit }) {
  const register = useLocation().pathname === "/register";
  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    onSubmit(fields, register);
  }

  return (
    <div className="auth">
      <form key={register} className="card" onSubmit={submit}>
        <div className="auth-heading">
          <Logo />
          <ThemePicker />
        </div>
        <h1>{register ? "Create account" : "Sign in"}</h1>
        {register && (
          <p className="help-text">
            New accounts start as Testers. An admin can change your role and add
            you to projects.
          </p>
        )}
        {register && (
          <label>
            Full name
            <input name="name" required minLength={3} maxLength={50} />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" required minLength={8} />
        </label>
        {register && (
          <>
            <label>
              Confirm password
              <input
                name="confirmPassword"
                type="password"
                required
                minLength={8}
              />
            </label>
            <label>
              Admin invitation (optional)
              <input name="invite" type="password" />
            </label>
          </>
        )}
        <button className="primary" disabled={busy}>
          {register ? "Register" : "Sign in"}
        </button>
        {demo && (
          <button type="button" disabled={busy} onClick={onDemo}>
            Open demo
          </button>
        )}
        <Link to={register ? "/login" : "/register"}>
          {register ? "Back to sign in" : "Create account"}
        </Link>
      </form>
    </div>
  );
}
