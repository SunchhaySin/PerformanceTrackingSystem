import { Navigate, Outlet } from "react-router-dom";
import Loading from "./dialogs/action_modal";

type Role = "student" | "instructor";

function ProtectedRoute({
  isLoggedIn,
  allowedRole,
  authLoading,
}: {
  isLoggedIn: { email: string; role: Role } | null;
  allowedRole: Role;
  authLoading: boolean;
}) {
  if (authLoading) {
    return <div>Verifying authentication...</div>;
  }

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  if (isLoggedIn.role !== allowedRole) {
    return (
      <Navigate
        to={isLoggedIn.role === "student" ? "/dashboard" : "/instructor"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;