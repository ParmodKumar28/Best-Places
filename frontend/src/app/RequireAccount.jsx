import { Navigate, Outlet, useLocation } from "react-router-dom";
import { session } from "#/lib/session.js";

export const RequireAccount = () => {
  const { pathname, search } = useLocation();
  if (session.use()) return <Outlet />;
  return <Navigate to="/sign-in" replace state={{ from: pathname + search }} />;
};
