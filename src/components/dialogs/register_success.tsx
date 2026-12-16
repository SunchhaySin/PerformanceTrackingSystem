import { CircleCheck } from "lucide-react";

type RegisterSuccessProps = {
  name: string;
  role: "student" | "instructor";
  onContinue: () => void;
};

export default function RegisterSuccess({ name, role, onContinue }: RegisterSuccessProps) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-(--color-border) bg-(--color-surface) p-8 text-center shadow-xl">
      <span className="flex size-14 items-center justify-center rounded-full bg-(--color-secondary-soft) text-(--color-secondary-action)">
        <CircleCheck className="size-8" />
      </span>

      <h2 className="text-xl font-semibold text-(--color-text)">Profile created</h2>

      <p className="text-sm text-(--color-text-muted)">
        Welcome, <b className="text-(--color-text)">{name}</b>! Your {role} account is ready. Please Login to continue!
      </p>

      <button
        type="button"
        autoFocus
        onClick={onContinue}
        className="mt-2 h-11 w-full rounded-lg bg-(--color-primary-action) font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover)"
      >
        Continue
      </button>
    </div>
  );
}