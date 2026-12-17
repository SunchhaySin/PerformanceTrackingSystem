import { useEffect, useState } from "react";
import "./App.css";
import Header from "./components/header";
import Landing from "./components/landing";
import Login from "./components/dialogs/login";
import CreateProfile from "./components/dialogs/create_profile";
import RegisterSuccess from "./components/dialogs/register_success";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/protected_routes";
import InstructorDashboard from "./components/dashboard/Instructor_Dashboard";
import StudentDashboard from "./components/dashboard/Student_Dashboard";
import Confirm from "./components/dialogs/action_modal";
import type { Role, User } from "./types/user";
import { useCourses } from "./store/instructor/course_store";
import  Modal  from "./components/modal";
import InstructorCourseView from "./components/coursePage/instructor_view";
import StudentCourseView from "./components/coursePage/student_view";
import { useStudent } from "./store/students/course_store"

type AuthMode = "login" | "signup" | null;

function App() {
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [loginRole, setLoginRole] = useState<Role>("student");
  const [isConfirm, setIsConfirm] = useState(false);
  const [registered, setRegistered] = useState<{
    name: string;
    role: Role;
  } | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        console.log("Auth verification:", res.status, data);
        
        if (!res.ok) {
          console.error("Authentication rejected:", data);
          localStorage.removeItem("token");
          setIsLoggedIn(null);
          return;
        }
        

        setIsLoggedIn(data as User);
      } catch (err) {
        console.error("Authentication verification failed:", err);
        setIsLoggedIn(null);
      } finally {
        setAuthLoading(false);
      }
    };

    verifyAuth();
  }, []);

  const openLogin = (role: Role = "student") => {
    setLoginRole(role);
    setAuthMode("login");
  };

  const logOut = () => {
    localStorage.removeItem("token");
    useStudent.getState().reset();
    useCourses.getState().reset();
    setIsLoggedIn(null);
    setIsConfirm(false);
    navigate("/");
  };

  const close = () => setAuthMode(null);

  const navigate = useNavigate();

  return (
    <div className="flex h-dvh w-full min-w-0 flex-col overflow-x-hidden text-(--color-text)">
      <Header
        onLogin={() => openLogin()}
        onLogout={() => setIsConfirm(true)}
        onCreateProfile={() => setAuthMode("signup")}
        isLoggedIn={isLoggedIn}
      />

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
          <Routes>
            <Route
              path="/"
              element={
                <Landing
                  onLogin={openLogin}
                  onCreateProfile={() => setAuthMode("signup")}
                />
              }
            />
            <Route
              element={
                <ProtectedRoute
                  isLoggedIn={isLoggedIn}
                  allowedRole="student"
                  authLoading={authLoading}
                />
              }
            >
              <Route path="/dashboard" element={<StudentDashboard />} />
              <Route path="/my-courses/:courseCode" element={<StudentCourseView />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  isLoggedIn={isLoggedIn}
                  allowedRole="instructor"
                  authLoading={authLoading}
                />
              }
            >
              <Route path="/instructor" element={<InstructorDashboard user={isLoggedIn}/>} />
              <Route path="/courses/:courseCode" element={<InstructorCourseView />} />
            </Route>

            {/* Routes the user back to the right path "/" */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {authMode === "login" && (
        <Modal onClose={close}>
          <Login
            initialRole={loginRole}
            onSuccess={(info) => {
              setIsLoggedIn(info);
              close();
              navigate(info.role === "student" ? "/dashboard" : "/instructor");
            }}
          />
        </Modal>
      )}

      {authMode === "signup" && (
        <Modal onClose={registered ? () => {} : close}>
          {registered ? (
            <RegisterSuccess
              name={registered.name}
              role={registered.role}
              onContinue={() => {
                setRegistered(null);
                close();
                setAuthMode("login");
              }}
            />
          ) : (
            <CreateProfile onSuccess={(info) => setRegistered(info)} />
          )}
        </Modal>
      )}

      {isConfirm && isLoggedIn && (
        <Modal onClose={() => setIsConfirm(false)}>
          <Confirm
            message="Do you want to Log Out?"
            type="logout"
            role={isLoggedIn.role}
            onAction={logOut}
            onClose={() => setIsConfirm(false)}
          />
        </Modal>
      )}
    </div>
  );
}

export default App;