import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  ClipboardList,
  FileText,
  Receipt,
  CreditCard,
  Bell,
  LogOut,
} from "lucide-react";

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role?.name;

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
    {
      name: "Utilisateurs",
      path: "/users",
      icon: Users,
      roles: ["Admin"],
    },
    {
      name: "Patients",
      path: "/patients",
      icon: Users,
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
    {
      name: "Médecins",
      path: "/doctors",
      icon: Stethoscope,
      roles: ["Admin", "Médecin", "Réceptionniste"],
    },
    {
      name: "Rendez-vous",
      path: "/appointments",
      icon: CalendarDays,
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
    {
      name: "Consultations",
      path: "/consultations",
      icon: ClipboardList,
      roles: ["Admin", "Médecin"],
    },
    {
      name: "Dossiers médicaux",
      path: "/medical-records",
      icon: FileText,
      roles: ["Admin", "Médecin"],
    },
    {
      name: "Factures",
      path: "/invoices",
      icon: Receipt,
      roles: ["Admin", "Réceptionniste"],
    },
    {
      name: "Paiements",
      path: "/payments",
      icon: CreditCard,
      roles: ["Admin", "Réceptionniste"],
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: Bell,
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
  ];

  const visibleItems = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erreur de déconnexion :", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span>M</span>
          <div>
            <h2>MediCare</h2>
            <p>Gestion de clinique</p>
          </div>
        </div>

        <nav className="sidebar-menu">
          {visibleItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `menu-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Déconnexion
        </button>
      </aside>

      <div className="layout-content">
        <header className="layout-header">
          <div>
            <strong>{user?.name || "Utilisateur"}</strong>
            <p>{role || "Espace de gestion MediCare"}</p>
          </div>
        </header>

        <main className="layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
