import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Patients() {
  const { user } = useAuth();

  const role = user?.role?.name;

  const canManage = ["Admin", "Réceptionniste"].includes(role);
  const canDelete = role === "Admin";

  const emptyForm = {
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    blood_group: "",
    create_account: false,
    password: "",
    password_confirmation: "",
  };

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPatients = async () => {
    try {
      const response = await api.get("/patients");
      const data = response.data;

      setPatients(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openCreateForm = () => {
    if (!canManage) return;

    setEditingPatient(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (patient) => {
    if (!canManage) return;

    setEditingPatient(patient);

    setForm({
      first_name: patient.first_name || "",
      last_name: patient.last_name || "",
      date_of_birth: patient.date_of_birth || "",
      gender: patient.gender || "",
      phone: patient.phone || "",
      email: patient.email || "",
      address: patient.address || "",
      blood_group: patient.blood_group || "",
      create_account: false,
      password: "",
      password_confirmation: "",
    });

    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canManage) return;

    setError("");
    setSaving(true);

    try {
      if (editingPatient) {
        const payload = { ...form };

        delete payload.create_account;
        delete payload.password;
        delete payload.password_confirmation;

        await api.put(`/patients/${editingPatient.id}`, payload);
      } else {
        const createPayload = { ...form };

        if (!createPayload.create_account) {
          delete createPayload.password;
          delete createPayload.password_confirmation;
        }

        await api.post("/patients", createPayload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingPatient(null);
      setLoading(true);

      await fetchPatients();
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

  const handleDelete = async (patient) => {
    if (!canDelete) return;

    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le patient ${patient.first_name} ${patient.last_name} ?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/patients/${patient.id}`);

      setLoading(true);
      await fetchPatients();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de supprimer ce patient."
      );
    }
  };

  const filteredPatients = patients.filter((patient) =>
    `${patient.first_name || ""} ${patient.last_name || ""} ${patient.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des patients</h1>
          <p>Consultez et gérez les patients de la clinique.</p>
        </div>

        {canManage && (
          <button className="add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Nouveau patient
          </button>
        )}
      </header>

      {showForm && canManage && (
        <section className="management-card patient-form-card">
          <div className="management-toolbar">
            <h2>
              {editingPatient
                ? "Modifier le patient"
                : "Ajouter un patient"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingPatient(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="patient-form">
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
              <label>Date de naissance</label>
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Sexe</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Choisir</option>
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
              </select>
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
              <label>Groupe sanguin</label>
              <select
                name="blood_group"
                value={form.blood_group}
                onChange={handleChange}
              >
                <option value="">Choisir</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div className="form-group">
              <label>Adresse</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
              />
            </div>

            {!editingPatient && (
              <>
                <div className="account-option">
                  <label>
                    <input
                      type="checkbox"
                      name="create_account"
                      checked={form.create_account}
                      onChange={handleChange}
                    />
                    Créer également un compte utilisateur
                  </label>
                </div>

                {form.create_account && (
                  <>
                    <div className="form-group">
                      <label>Mot de passe</label>
                      <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        minLength="8"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Confirmer le mot de passe</label>
                      <input
                        type="password"
                        name="password_confirmation"
                        value={form.password_confirmation}
                        onChange={handleChange}
                        minLength="8"
                        required
                      />
                    </div>
                  </>
                )}
              </>
            )}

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
                : editingPatient
                  ? "Enregistrer les modifications"
                  : "Ajouter le patient"}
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
            <Users size={22} />
            <h2>Liste des patients</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher un patient..."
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
                  <th>Prénom</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Groupe sanguin</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.length > 0 ? (
                  filteredPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td>{patient.first_name || "—"}</td>
                      <td>{patient.last_name || "—"}</td>
                      <td>{patient.email || "—"}</td>
                      <td>{patient.phone || "—"}</td>
                      <td>{patient.blood_group || "—"}</td>

                      <td>
                        <div className="user-actions">
                          {canManage && (
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() => openEditForm(patient)}
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>
                          )}

                          {canDelete && (
                            <button
                              type="button"
                              className="delete-action"
                              onClick={() => handleDelete(patient)}
                              title="Supprimer"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}

                          {!canManage && <span>—</span>}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      Aucun patient trouvé.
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

export default Patients;
