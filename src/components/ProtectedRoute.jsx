import {
  Navigate,
  Outlet
} from "react-router-dom";

export default function ProtectedRoute() {

  const token = localStorage.getItem("token");

  // NOT LOGGED IN
  if (!token) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // LOGGED IN
  return <Outlet />;
}