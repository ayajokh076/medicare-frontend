import { useEffect, useState } from "react";
import {
  Search,
  Stethoscope,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Doctors() {
  const { user } = useAuth();

  const emptyForm = {
    first_name: "",
    last_name: "",
    specialty: "",
    phone: "",
    email: "",
    license_number: "",
    user_id: "",
  };

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const isAdmin = user?.role?.name === "Admin";

  const fetchDoctors = async () => {
    try {
      const response = await api.get("/doctors");
      const data = response.data;

      setDoctors(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les médecins.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateForm = () => {
    setEditingDoctor(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (doctor) => {
    setEditingDoctor(doctor);

    setForm({
      first_name: doctor.first_name || "",
      last_name: doctor.last_name || "",
      specialty: doctor.specialty || "",
      phone: doctor.phone || "",
      email: doctor.email || "",
      license_number: doctor.license_number || "",
      user_id: doctor.user_id ? String(doctor.user_id) : "",
    });

    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
        user_id: form.user_id ? Number(form.user_id) : null,
      };

      if (!payload.phone) payload.phone = null;
      if (!payload.email) payload.email = null;
      if (!payload.license_number) payload.license_number = null;

      if (editingDoctor) {
        await api.put(`/doctors/${editingDoctor.id}`, payload);
      } else {
        await api.post("/doctors", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingDoctor(null);
      setLoading(true);
      await fetchDoctors();
    } catch (err) {
      const errors = err.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message ||
            "Une erreur est survenue."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doctor) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer Dr. ${doctor.first_name} ${doctor.last_name} ?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/doctors/${doctor.id}`);
      setLoading(true);
      await fetchDoctors();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de supprimer ce médecin."
      );
    }
  };

  const filteredDoctors = doctors.filter((doctor) =>
    `${doctor.first_name || ""} ${doctor.last_name || ""} ${doctor.specialty || ""} ${doctor.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des médecins</h1>
          <p>Consultez et gérez les informations des médecins.</p>
        </div>

        {isAdmin && (
          <button className="add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Nouveau médecin
          </button>
        )}
      </header>

      {showForm && isAdmin && (
        <section className="management-card doctor-form-card">
          <div className="management-toolbar">
            <h2>
              {editingDoctor ? "Modifier le médecin" : "Ajouter un médecin"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingDoctor(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="doctor-form">
            <div className="form-group">
              <label>Prénom</label>
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Nom</label>
              <input
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Spécialité</label>
              <input
                name="specialty"
                value={form.specialty}
                onChange={handleChange}
                placeholder="Médecine générale..."
                required
              />
            </div>

            <div className="form-group">
              <label>Téléphone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Numéro de licence</label>
              <input
                name="license_number"
                value={form.license_number}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>ID du compte médecin (facultatif)</label>
              <input
                type="number"
                name="user_id"
                value={form.user_id}
                onChange={handleChange}
                min="1"
                placeholder="ID du compte existant"
              />
            </div>

            {error && (
              <p className="management-error">{error}</p>
            )}

            <button
              type="submit"
              className="add-button"
              disabled={saving}
            >
              {saving
                ? "Enregistrement..."
                : editingDoctor
                  ? "Enregistrer les modifications"
                  : "Ajouter le médecin"}
            </button>
          </form>
        </section>
      )}

      {error && !showForm && (
        <p className="management-error">{error}</p>
      )}

      <section className="management-card">
        <div className="management-toolbar">
          <div className="management-title">
            <Stethoscope size={22} />
            <h2>Liste des médecins</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher un médecin..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="management-message">Chargement...</p>
        ) : (
          <div className="table-container">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Spécialité</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Licence</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map((doctor) => (
                    <tr key={doctor.id}>
                      <td>
                        {doctor.first_name} {doctor.last_name}
                      </td>
                      <td>{doctor.specialty || "—"}</td>
                      <td>{doctor.email || doctor.user?.email || "—"}</td>
                      <td>{doctor.phone || "—"}</td>
                      <td>{doctor.license_number || "—"}</td>

                      {isAdmin && (
                        <td>
                          <div className="user-actions">
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() => openEditForm(doctor)}
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              className="delete-action"
                              onClick={() => handleDelete(doctor)}
                              title="Supprimer"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={isAdmin ? 6 : 5}
                      className="empty-message"
                    >
                      Aucun médecin trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Doctors;
