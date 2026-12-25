import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  Users,
  Stethoscope,
  CalendarDays,
  CreditCard,
  FileText,
  Bell,
  ClipboardList,
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const role = user?.role?.name;

  const cards = [
    {
      title: "Patients",
      description: "Gestion des patients",
      icon: Users,
      path: "/patients",
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
    {
      title: "Médecins",
      description: "Gestion des médecins",
      icon: Stethoscope,
      path: "/doctors",
      roles: ["Admin", "Médecin", "Réceptionniste"],
    },
    {
      title: "Rendez-vous",
      description: "Suivi des rendez-vous",
      icon: CalendarDays,
      path: "/appointments",
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
    {
      title: "Consultations",
      description: "Gestion des consultations",
      icon: ClipboardList,
      path: "/consultations",
      roles: ["Admin", "Médecin"],
    },
    {
      title: "Dossiers médicaux",
      description: "Gestion des dossiers médicaux",
      icon: FileText,
      path: "/medical-records",
      roles: ["Admin", "Médecin"],
    },
    {
      title: "Factures et paiements",
      description: "Suivi financier",
      icon: CreditCard,
      path: "/invoices",
      roles: ["Admin", "Réceptionniste"],
    },
    {
      title: "Notifications",
      description: "Centre de notifications",
      icon: Bell,
      path: "/notifications",
      roles: ["Admin", "Médecin", "Réceptionniste", "Patient"],
    },
  ];

  const visibleCards = cards.filter((card) =>
    card.roles.includes(role)
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Dashboard</h1>
          <p>Bienvenue dans votre espace de gestion MediCare.</p>
        </div>
      </header>

      <section className="welcome-section">
        <h2>Bienvenue sur MediCare</h2>
        <p>
          Gérez facilement les patients, les médecins et les
          rendez-vous de votre clinique.
        </p>
      </section>

      <section className="dashboard-cards">
        {visibleCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className="dashboard-card"
              key={card.title}
              onClick={() => navigate(card.path)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(card.path);
                }
              }}
            >
              <Icon size={25} />
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default Dashboard;
