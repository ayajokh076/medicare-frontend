import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RequireRole({ allowedRoles, children }) {
  const { user } = useAuth();

  const role = user?.role?.name;

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default RequireRole;
