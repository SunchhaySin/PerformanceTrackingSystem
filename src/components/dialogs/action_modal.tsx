
import { LogOut, UserMinus } from "lucide-react";

type ConfirmProps = {
  message: string;
  role: "student" | "instructor";
  type: "logout" | "unenroll";
  onAction: () => void;
  onClose: () => void;
  isLoading?: boolean;
};

export default function Confirm({
  message,
  role,
  type,
  onAction,
  onClose,
  isLoading
}: ConfirmProps) {
  const isLogout = type === "logout";
  const Icon = isLogout ? LogOut : UserMinus;

  return (
    <div className="flex w-full min-w-xs flex-col items-center gap-5 rounded-2xl border border-(--color-border) bg-(--color-surface) p-2 shadow-xl sm:p-8">
      {/* Icon */}
      <div className="flex size-14 items-center justify-center rounded-full bg-(--color-status-missing)/10">
        <Icon className="size-7 text-(--color-status-missing)" />
      </div>

      {/* Content */}
      <div className="space-y-2 text-center">
        <h2 className="text-xl font-semibold text-(--color-text)">
          {isLogout ? "Confirm Logout" : "Confirm Unenrollment"}
        </h2>

        <p className="text-sm leading-relaxed text-(--color-text-muted)">
          {message}
        </p>
      </div>

      {/* Actions */}
      <div className="flex w-full gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="h-11 flex-1 rounded-lg border border-(--color-border) bg-(--color-surface) px-4 text-sm font-medium text-(--color-text) transition-colors hover:bg-(--color-primary-subtle)"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onAction}
          disabled={isLoading}
          className="h-11 flex-1 rounded-lg bg-(--color-status-missing) px-4 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading
            ? "Unenrolling..."
            : isLogout
              ? "Log out"
              : "Unenroll"}
        </button>
      </div>
    </div>
  );
}
