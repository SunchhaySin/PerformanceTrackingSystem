import { useState, type FormEvent } from "react";
import {
  UserRound, Lock, Eye, EyeOff, GraduationCap, Presentation,
} from "lucide-react";

type Role = "student" | "instructor";

export default function Login({
  initialRole = "student",
  onDone,
}: {
  initialRole?: Role;
  onDone?: () => void;
}) {
  const [role, setRole] = useState<Role>(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isStudent = role === "student";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${role}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      if (!res.ok) throw new Error("Invalid ID/email or password");
      const { token } = await res.json();
      localStorage.setItem("token", token);
      onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const tab = (r: Role) =>
    `flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      role === r
        ? "bg-(--color-primary) text-on-primary shadow-sm"
        : "text-text-muted hover:bg-primary-soft hover:text-text"
    }`;

  const box =
    "flex items-center gap-2 rounded-lg border border-border px-3 " +
    "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-border";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-border  bg-(--color-on-primary) p-6 shadow-xl sm:p-8"
    >
      <div>
        <h1 className="text-2xl font-semibold text-text">
          {isStudent ? "Student" : "Instructor"} login
        </h1>
        <p className="text-sm text-text-muted">Log in to continue</p>
      </div>

      <div role="tablist" aria-label="Account type" className="flex gap-1 rounded-lg p-1 border border-(--color-border)">
        <button type="button" role="tab" aria-selected={isStudent} className={tab("student")}
          onClick={() => { setRole("student"); setError(""); }}>
          <GraduationCap className="size-4" /> Student
        </button>
        <button type="button" role="tab" aria-selected={!isStudent} className={tab("instructor")}
          onClick={() => { setRole("instructor"); setError(""); }}>
          <Presentation className="size-4" /> Instructor
        </button>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 w-full border-b border-border pb-1 text-xs font-semibold uppercase tracking-wide text-primary-action">
          Account
        </legend>

        <label className="flex flex-col gap-1 text-sm text-text">
          {isStudent ? "Student ID or email" : "Email"}
          <div className={box}>
            <UserRound className="size-5 text-text-muted" />
            <input
              required autoComplete="username" autoCapitalize="none" spellCheck={false}
              placeholder={isStudent ? "2026-0123 or you@school.edu" : "you@school.edu"}
              value={identifier} onChange={(e) => setIdentifier(e.target.value)}
              className="h-11 w-full bg-transparent outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1 text-sm text-text">
          Password
          <div className={box}>
            <Lock className="size-5 text-text-muted" />
            <input
              type={showPassword ? "text" : "password"} required
              autoComplete="current-password" placeholder="Password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full bg-transparent outline-none"
            />
            <button
              type="button" onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-text-muted hover:text-text"
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </label>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-lg bg-status-missing-bg px-3 py-2 text-sm text-status-missing">
          {error}
        </p>
      )}

      <button
        type="submit" disabled={loading}
        className="h-11 rounded-lg bg-(--color-primary) font-medium text-on-primary hover:bg-(--color-primary-hover) disabled:opacity-60"
      >
        {loading ? "Signing in…" : "Login"}
      </button>
    </form>
  );
}