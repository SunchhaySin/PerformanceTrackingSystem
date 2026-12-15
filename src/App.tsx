import { useEffect, useState, type ReactNode } from "react";
import "./App.css";
import Header from "./components/header";
import Landing from "./components/landing";
import Login from "./components/dialogs/login";
import CreateProfile from "./components/dialogs/create_profile";

type AuthMode = "login" | "signup" | null;
type Role = "student" | "instructor";

function Modal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function App() {
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [loginRole, setLoginRole] = useState<Role>("student");

  const openLogin = (role: Role = "student") => {
    setLoginRole(role);
    setAuthMode("login");
  };
  const close = () => setAuthMode(null);

  return (
    <div className="flex h-dvh w-dvw flex-col text-text">
      <Header onLogin={() => openLogin()} onCreateProfile={() => setAuthMode("signup")} />

      <main className="flex flex-1 flex-col overflow-y-auto">
        <Landing onLogin={openLogin} onCreateProfile={() => setAuthMode("signup")} />
      </main>

      {authMode === "login" && (
        <Modal onClose={close}>
          <Login initialRole={loginRole} onDone={close} />
        </Modal>
      )}

      {authMode === "signup" && (
        <Modal onClose={close}>
          <CreateProfile onDone={close} />
        </Modal>
      )}
    </div>
  );
}

export default App;