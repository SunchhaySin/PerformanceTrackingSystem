import {
  GraduationCap,
  CircleUserRound,
  LogIn,
  LogOut,
  UserPlus,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "../hooks/useTheme";

type HeaderProps = {
  onLogin: () => void;
  onLogout: () => void;
  onCreateProfile: () => void;
  isLoggedIn: { email: string; role: "student" | "instructor" } | null;
};

export default function Header({
  onLogin,
  onLogout,
  onCreateProfile,
  isLoggedIn,
}: HeaderProps) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-(--color-border) bg-(--color-surface) px-4 shadow-sm sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-(--color-primary) text-primary-action">
          <GraduationCap className="size-6" />
        </div>
        <div className="leading-tight">
          <p className="text-base font-semibold text-text">
            Performance Tracker
          </p>
          <p className="hidden text-xs text-text-muted sm:block">
            Assignments, grades and feedback
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
          className="flex size-10 items-center justify-center rounded-lg border border-(--color-border) text-text-muted transition-colors hover:bg-(--color-primary-subtle) hover:text-(--color-text)"
        >
          {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
        {isLoggedIn! ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onLogout}
              className="flex h-10 items-center gap-2 rounded-lg border border-(--color-primary-action) px-3 text-sm font-medium text-primary-action transition-colors  hover:bg-(--color-primary-soft) sm:px-4"
            >
              <LogOut className="size-5" />
              <span>Logout</span>
            </button>
            <button
              type="button"
              className="flex h-10 items-center gap-2 rounded-lg border border-(--color-border) px-3 text-sm font-medium text-(--color-text) hover:bg-(--color-primary-subtle)"
            >
              <CircleUserRound className="size-5 text-(--color-primary-action)" />
              <span className="hidden sm:inline">{}</span>
            </button>
          </div>
        ) : (
          <nav className="hidden items-center gap-3 sm:flex">
            <button
              type="button"
              onClick={onLogin}
              className="flex h-10 items-center gap-2 rounded-lg border border-(--color-primary-action) px-3 text-sm font-medium text-primary-action transition-colors  hover:bg-(--color-primary-soft) sm:px-4"
            >
              <LogIn className="size-5" />
              <span>Login</span>
            </button>

            <button
              type="button"
              onClick={onCreateProfile}
              className="flex h-10 items-center gap-2 rounded-lg bg-(--color-primary) px-3 text-sm font-medium text-on-primary transition-colors hover:bg-(--color-primary-hover) sm:px-4"
            >
              <UserPlus className="size-5" />
              <span className="hidden sm:inline">Create profile</span>
              <span className="sm:hidden">Sign up</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
