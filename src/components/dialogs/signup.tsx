import { useState, type FormEvent } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

type Props = { role: "student" | "instructor" };

export default function Signup({ role }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${role}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error("Invalid email or password");
      const { token } = await res.json();
      localStorage.setItem("token", token);
      // navigate to the dashboard here
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const field =
    "flex items-center gap-2 rounded-lg border border-border bg-surface px-3 " +
    "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-border";

  return (
    <div className="flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w- flex-col gap-4 rounded-2xl border border-border bg-surface p-8 shadow-xl bg-(--color-on-primary)"
      >
        <div>
          <h1 className="text-2xl font-semibold text-text">
            {role === "student" ? "Student" : "Instructor"} Registration
          </h1>
          <p className="text-sm text-text-muted">Sign in to continue</p>
        </div>

        <label className="flex flex-col gap-1 text-sm text-text">
          Email
          <div className={field}>
            <Mail className="size-5 text-text-muted" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full bg-transparent outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1 text-sm text-text">
          Password
          <div className={field}>
            <Lock className="size-5 text-text-muted" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full bg-transparent outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-text-muted hover:text-text"
            >
              {showPassword ? (
                <EyeOff className="size-5" />
              ) : (
                <Eye className="size-5" />
              )}
            </button>
          </div>
        </label>

        <label className="flex flex-col gap-1 text-sm text-text">
          Confirm Password
          <div className={field}>
            <Lock className="size-5 text-text-muted" />
            <input
              id="password"
              type={showConfirmPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Re-enter Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-11 w-full bg-transparent outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-text-muted hover:text-text"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-5" />
              ) : (
                <Eye className="size-5" />
              )}
            </button>
          </div>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-status-missing-bg px-3 py-2 text-sm text-status-missing"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-lg bg-(--color-primary) font-medium text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Login"}
        </button>
      </form>
    </div>
  );
}
