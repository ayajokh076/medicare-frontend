import { useEffect, useState } from "react";
import {
  Search,
  ClipboardList,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Consultations() {
  const { user } = useAuth();

  const role = user?.role?.name;
  const isAdmin = role === "Admin";
  const canManage = isAdmin || role === "Médecin";

  const emptyForm = {
    appointment_id: "",
    diagnosis: "",
    symptoms: "",
    treatment: "",
    prescription: "",
    consultation_date: "",
  };

  const [consultations, setConsultations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchConsultations = async () => {
    try {
      const response = await api.get("/consultations");
      const data = response.data;
      setConsultations(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les consultations.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments");
      const data = response.data;
      setAppointments(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les rendez-vous.");
    }
  };

  useEffect(() => {
    fetchConsultations();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateForm = async () => {
    setEditingConsultation(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
    await fetchAppointments();
  };

  const openEditForm = async (consultation) => {
    setEditingConsultation(consultation);

    setForm({
      appointment_id: String(consultation.appointment_id || ""),
      diagnosis: consultation.diagnosis || "",
      symptoms: consultation.symptoms || "",
      treatment: consultation.treatment || "",
      prescription: consultation.prescription || "",
      consultation_date: consultation.consultation_date
        ? String(consultation.consultation_date).slice(0, 10)
        : "",
    });

    setError("");
    setShowForm(true);

    if (isAdmin) {
      await fetchAppointments();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        diagnosis: form.diagnosis,
        symptoms: form.symptoms,
        treatment: form.treatment,
        prescription: form.prescription,
        consultation_date: form.consultation_date,
      };

      if (!editingConsultation || isAdmin) {
        payload.appointment_id = Number(form.appointment_id);
      }

      if (editingConsultation) {
        await api.put(
          `/consultations/${editingConsultation.id}`,
          payload
        );
      } else {
        await api.post("/consultations", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingConsultation(null);
      setLoading(true);
      await fetchConsultations();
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

  const handleDelete = async (consultation) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette consultation ?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/consultations/${consultation.id}`);
      setLoading(true);
      await fetchConsultations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cette consultation."
      );
    }
  };

  const getPatientName = (consultation) => {
    const patient = consultation.appointment?.patient;

    return patient
      ? `${patient.first_name || ""} ${patient.last_name || ""}`.trim()
      : "—";
  };

  const getDoctorName = (consultation) => {
    const doctor = consultation.appointment?.doctor;

    return doctor
      ? `Dr. ${doctor.first_name || ""} ${doctor.last_name || ""}`.trim()
      : "—";
  };

  const filteredConsultations = consultations.filter((consultation) =>
    `${getPatientName(consultation)} ${getDoctorName(consultation)} ${consultation.diagnosis || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des consultations</h1>
          <p>Consultez et gérez les consultations médicales.</p>
        </div>

        {canManage && (
          <button className="add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Nouvelle consultation
          </button>
        )}
      </header>

      {showForm && canManage && (
        <section className="management-card consultation-form-card">
          <div className="management-toolbar">
            <h2>
              {editingConsultation
                ? "Modifier la consultation"
                : "Ajouter une consultation"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingConsultation(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="consultation-form">
            {(isAdmin || !editingConsultation) && (
              <div className="form-group full-width">
                <label>Rendez-vous</label>
                <select
                  name="appointment_id"
                  value={form.appointment_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choisir un rendez-vous</option>

                  {appointments.map((appointment) => (
                    <option
                      key={appointment.id}
                      value={appointment.id}
                    >
                      #{appointment.id} -{" "}
                      {appointment.patient?.first_name}{" "}
                      {appointment.patient?.last_name} -{" "}
                      {appointment.appointment_date
                        ? String(appointment.appointment_date).slice(0, 10)
                        : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Date de consultation</label>
              <input
                type="date"
                name="consultation_date"
                value={form.consultation_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Diagnostic</label>
              <textarea
                name="diagnosis"
                value={form.diagnosis}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Symptômes</label>
              <textarea
                name="symptoms"
                value={form.symptoms}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Traitement</label>
              <textarea
                name="treatment"
                value={form.treatment}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group full-width">
              <label>Prescription</label>
              <textarea
                name="prescription"
                value={form.prescription}
                onChange={handleChange}
                rows="3"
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
                : editingConsultation
                  ? "Enregistrer les modifications"
                  : "Ajouter la consultation"}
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
            <ClipboardList size={22} />
            <h2>Liste des consultations</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher une consultation..."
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
                  <th>Patient</th>
                  <th>Médecin</th>
                  <th>Date</th>
                  <th>Diagnostic</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredConsultations.length > 0 ? (
                  filteredConsultations.map((consultation) => (
                    <tr key={consultation.id}>
                      <td>{getPatientName(consultation)}</td>
                      <td>{getDoctorName(consultation)}</td>
                      <td>
                        {consultation.consultation_date
                          ? String(consultation.consultation_date).slice(0, 10)
                          : "—"}
                      </td>
                      <td>{consultation.diagnosis || "—"}</td>

                      {canManage && (
                        <td>
                          <div className="user-actions">
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() => openEditForm(consultation)}
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>

                            {isAdmin && (
                              <button
                                type="button"
                                className="delete-action"
                                onClick={() => handleDelete(consultation)}
                                title="Supprimer"
                              >
                                <Trash2 size={17} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={canManage ? 5 : 4}
                      className="empty-message"
                    >
                      Aucune consultation trouvée.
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

export default Consultations;
