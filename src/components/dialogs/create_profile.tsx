import { useState, type FormEvent, type ReactNode } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Calendar,
  Globe,
  Building2,
  BookOpen,
  IdCard,
  School,
  GraduationCap,
  Presentation,
  CalendarCheck,
  KeyRound,
  CircleAlert,
} from "lucide-react";

type ProfileType = "student" | "instructor";

const FACULTIES: Record<string, string[]> = {
  Engineering: [
    "Computer Science",
    "Civil Engineering",
    "Electrical Engineering",
    "Mechanical Engineering",
  ],
  Business: ["Accounting", "Finance", "Marketing", "Management"],
  Science: ["Mathematics", "Physics", "Chemistry", "Biology"],
  "Arts & Humanities": ["Languages", "History", "Philosophy", "Design"],
  Education: [
    "Primary Education",
    "Secondary Education",
    "Educational Technology",
  ],
};
const YEARS = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5+", "Graduate"];
const GENDERS = ["Female", "Male", "Other", "Prefer not to say"];

const inputBox =
  "flex items-center gap-2 rounded-lg border border-border bg-surface px-3 " +
  "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-border";

const inputEl =
  "h-11 w-full bg-transparent outline-none disabled:text-text-muted";

function Field({
  label,
  icon,
  children,
  className = "",
}: {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm text-text ${className}`}>
      {label}
      <div className={inputBox}>
        {icon && <span className="text-text-muted [&>svg]:size-5">{icon}</span>}
        {children}
      </div>
    </label>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} icon={<Lock />}>
      <input
        type={show ? "text" : "password"}
        required
        minLength={8}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputEl}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="text-(--color-text-muted) hover:text-(--color-text)"
      >
        {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </Field>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 w-full border-b border-(--color-border) pb-1 text-xs font-semibold uppercase tracking-wide text-(--color-primary-action)">
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function calcAge(dob: string): string {
  if (!dob) return "";
  const b = new Date(dob),
    n = new Date();
  let age = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) age--;
  return age >= 0 ? String(age) : "";
}

const initial = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  dob: "",
  gender: "",
  nationality: "",
  phone: "",
  studentId: "",
  division: "",
  faculty: "",
  major: "",
  academicYear: "",
  yearEnrolled: "",
  title: "",
  inviteCode: "",
};

export default function CreateProfile({
  onSuccess,
}: {
  onSuccess?: (info: { name: string; role: ProfileType }) => void;
}) {
  const [profileType, setProfileType] = useState<ProfileType>("student");
  const [f, setF] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof initial) => (e: { target: { value: string } }) =>
    setF((p) => ({ ...p, [k]: e.target.value }));
  const today = new Date().toISOString().split("T")[0];
  const age = calcAge(f.dob);
  const isStudent = profileType === "student";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (f.password !== f.confirmPassword)
      return setError("Passwords do not match");
    if (isStudent && Number(age) < 14)
      return setError("Please check your date of birth. Must be at least 14Yo");

    setLoading(true);
    try {
      const { confirmPassword, ...rest } = f;
      void confirmPassword;
      const payload = {
        ...rest,
        firstName: f.firstName.trim(),
        lastName: f.lastName.trim(),
        email: f.email.trim().toLowerCase(),
      };

      const res = await fetch(`/api/auth/register/${profileType}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload), // age is NOT sent: the server derives it from dob
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Could not create profile");
      }
      // const { token } = await res.json();
      // localStorage.setItem("token", token);
      onSuccess?.({ name: f.firstName.trim(), role: profileType });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-h-[90dvh] w-full max-w-2xl flex-col gap-5 overflow-y-auto rounded-2xl border border-(--color-border) bg-(--color-on-primary) p-6 shadow-xl sm:p-8"
    >
      <div>
        <h1 className="text-2xl font-semibold text-(--color-primary-hover)">
          {isStudent ? "Student" : "Instructor"} registration form
        </h1>
        <p className="text-sm text-(--color-text-muted)">
          Create your profile to get started
        </p>
      </div>

      <Section title="Account">
        <Field label="First name" icon={<User />}>
          <input
            required
            autoComplete="given-name"
            placeholder="Jane"
            value={f.firstName}
            onChange={set("firstName")}
            className={inputEl}
          />
        </Field>
        <Field label="Last name" icon={<User />}>
          <input
            required
            autoComplete="family-name"
            placeholder="Doe"
            value={f.lastName}
            onChange={set("lastName")}
            className={inputEl}
          />
        </Field>
        <Field label="Email" icon={<Mail />} className="sm:col-span-2">
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@school.edu"
            value={f.email}
            onChange={set("email")}
            className={inputEl}
          />
        </Field>
        <PasswordField
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={f.password}
          onChange={(v) => setF((p) => ({ ...p, password: v }))}
        />
        <PasswordField
          label="Confirm password"
          placeholder="Re-enter password"
          autoComplete="new-password"
          value={f.confirmPassword}
          onChange={(v) => setF((p) => ({ ...p, confirmPassword: v }))}
        />
      </Section>

      {isStudent ? (
        <>
          <Section title="Personal information">
            <Field label="Date of birth" icon={<Calendar />}>
              <input
                type="date"
                required
                max={today}
                value={f.dob}
                onChange={set("dob")}
                className={inputEl}
              />
            </Field>
            <Field label="Age" icon={<Calendar />}>
              <input
                disabled
                value={age}
                placeholder="Calculated automatically"
                className={inputEl}
              />
            </Field>
            <Field label="Gender (optional)" icon={<User />}>
              <select
                value={f.gender}
                onChange={set("gender")}
                className={inputEl}
              >
                <option value="">Select…</option>
                {GENDERS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </Field>
            <Field label="Nationality" icon={<Globe />}>
              <input
                required
                placeholder="e.g. Thai"
                value={f.nationality}
                onChange={set("nationality")}
                className={inputEl}
              />
            </Field>
            <Field label="Phone" icon={<Phone />} className="sm:col-span-2">
              <input
                type="tel"
                autoComplete="tel"
                placeholder="+66 12 345 6789"
                value={f.phone}
                onChange={set("phone")}
                className={inputEl}
              />
            </Field>
          </Section>

          <Section title="Academic information">
            <Field label="Student ID" icon={<IdCard />}>
              <input
                required
                placeholder="e.g. 2026-0123"
                value={f.studentId}
                onChange={set("studentId")}
                className={inputEl}
              />
            </Field>
            <Field label="Division" icon={<School />}>
              <select
                required
                value={f.division}
                onChange={set("division")}
                className={inputEl}
              >
                <option value="">Select…</option>
                <option value="bachelor">bachelor</option>
                <option value="master">master</option>
                <option value="PHD">PHD</option>
              </select>
            </Field>
            <Field label="Faculty" icon={<Building2 />}>
              <select
                required
                value={f.faculty}
                onChange={(e) =>
                  setF((p) => ({ ...p, faculty: e.target.value, major: "" }))
                }
                className={inputEl}
              >
                <option value="">Select…</option>
                {Object.keys(FACULTIES).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Major" icon={<BookOpen />}>
              <select
                required
                disabled={!f.faculty}
                value={f.major}
                onChange={set("major")}
                className={inputEl}
              >
                <option value="">
                  {f.faculty ? "Select…" : "Choose a faculty first"}
                </option>
                {(FACULTIES[f.faculty] ?? []).map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Field>
            <Field label="Academic year / level" icon={<GraduationCap />}>
              <select
                required
                value={f.academicYear}
                onChange={set("academicYear")}
                className={inputEl}
              >
                <option value="">Select…</option>
                {YEARS.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </Field>
            <Field label="Year Enrolled" icon={<CalendarCheck />}>
                <input
                required
                placeholder="e.g. 2026"
                value={f.yearEnrolled}
                onChange={set("yearEnrolled")}
                className={inputEl}
              />
            </Field>
          </Section>
        </>
      ) : (
        <Section title="Instructor details">
          <Field label="Faculty / department" icon={<Building2 />}>
            <select
              required
              value={f.faculty}
              onChange={set("faculty")}
              className={inputEl}
            >
              <option value="">Select…</option>
              {Object.keys(FACULTIES).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Title" icon={<Presentation />}>
            <input
              required
              placeholder="e.g. Lecturer"
              value={f.title}
              onChange={set("title")}
              className={inputEl}
            />
          </Field>
          <Field
            label="Invite code (Currently Unsupported)"
            icon={<KeyRound />}
            className="sm:col-span-2"
          >
            <input
              placeholder="Provided by your administrator - (Awaiting Future Update)"
              value={f.inviteCode}
              onChange={set("inviteCode")}
              className={inputEl}
              disabled={true}
            />
          </Field>
        </Section>
      )}

      {error && (
        <div className="flex items-center justify-center text-red-600">
          <CircleAlert className="mt-0.5 size-5 shrink-0" />
          <p
            role="alert"
            className="rounded-lg bg-status-missing-bg px-3 py-2 text-sm text-status-missing"
          >
            {error}
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="h-11 rounded-lg bg-(--color-primary) font-medium hover:bg-(--color-primary-hover) disabled:opacity-60 shrink-0"
      >
        {loading ? "Creating profile…" : "Create profile"}
      </button>

      <button
        type="button"
        onClick={() => {
          setProfileType(isStudent ? "instructor" : "student");
          setError("");
        }}
        className="flex items-center justify-center gap-2 text-sm text-text-(--color-muted) hover:text-(--color-text)"
      >
        {isStudent ? (
          <Presentation className="size-5" />
        ) : (
          <GraduationCap className="size-5" />
        )}
        {isStudent
          ? "Register as an instructor instead"
          : "Register as a student instead"}
      </button>
    </form>
  );
}
