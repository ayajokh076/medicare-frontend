
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsersPage from "./pages/Users";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import Consultations from "./pages/Consultations";
import MedicalRecords from "./pages/MedicalRecords";
import Invoices from "./pages/Invoices";
import Payments from "./pages/Payments";
import Notifications from "./pages/Notifications";

import RequireAuth from "./components/RequireAuth";
import RequireRole from "./components/RequireRole";
import Layout from "./components/Layout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route
              path="/users"
              element={
                <RequireRole allowedRoles={["Admin"]}>
                  <UsersPage />
                </RequireRole>
              }
            />

            <Route
              path="/patients"
              element={
                <RequireRole allowedRoles={["Admin", "Médecin", "Réceptionniste", "Patient"]}>
                  <Patients />
                </RequireRole>
              }
            />

            <Route
              path="/doctors"
              element={
                <RequireRole allowedRoles={["Admin", "Médecin", "Réceptionniste"]}>
                  <Doctors />
                </RequireRole>
              }
            />

            <Route
              path="/appointments"
              element={
                <RequireRole allowedRoles={["Admin", "Médecin", "Réceptionniste", "Patient"]}>
                  <Appointments />
                </RequireRole>
              }
            />

            <Route
              path="/consultations"
              element={
                <RequireRole allowedRoles={["Admin", "Médecin"]}>
                  <Consultations />
                </RequireRole>
              }
            />

            <Route
              path="/medical-records"
              element={
                <RequireRole allowedRoles={["Admin", "Médecin"]}>
                  <MedicalRecords />
                </RequireRole>
              }
            />

            <Route
              path="/invoices"
              element={
                <RequireRole allowedRoles={["Admin", "Réceptionniste"]}>
                  <Invoices />
                </RequireRole>
              }
            />

            <Route
              path="/payments"
              element={
                <RequireRole allowedRoles={["Admin", "Réceptionniste"]}>
                  <Payments />
                </RequireRole>
              }
            />

            <Route
              path="/notifications"
              element={
                <RequireRole allowedRoles={["Admin", "Médecin", "Réceptionniste", "Patient"]}>
                  <Notifications />
                </RequireRole>
              }
            />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
