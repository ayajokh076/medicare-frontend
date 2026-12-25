import { useEffect, useState } from "react";
import {
  Search,
  CalendarDays,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Appointments() {
  const { user } = useAuth();

  const emptyForm = {
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    status: "En attente",
    reason: "",
    notes: "",
  };

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const role = user?.role?.name;

  const canManage =
    role === "Admin" || role === "Réceptionniste";

  const isDoctor = role === "Médecin";

  const canEdit = canManage || isDoctor;

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments");
      const data = response.data;

      setAppointments(
        Array.isArray(data) ? data : data.data || []
      );
    } catch (err) {
      setError("Impossible de charger les rendez-vous.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFormData = async () => {
    try {
      const [patientsResponse, doctorsResponse] =
        await Promise.all([
          api.get("/patients"),
          api.get("/doctors"),
        ]);

      const patientsData = patientsResponse.data;
      const doctorsData = doctorsResponse.data;

      setPatients(
        Array.isArray(patientsData)
          ? patientsData
          : patientsData.data || []
      );

      setDoctors(
        Array.isArray(doctorsData)
          ? doctorsData
          : doctorsData.data || []
      );
    } catch (err) {
      setError(
        "Impossible de charger les patients ou les médecins."
      );
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateForm = async () => {
    setEditingAppointment(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);

    await fetchFormData();
  };

  const openEditForm = async (appointment) => {
    setEditingAppointment(appointment);

    setForm({
      patient_id: String(appointment.patient_id || ""),
      doctor_id: String(appointment.doctor_id || ""),
      appointment_date: appointment.appointment_date
        ? String(appointment.appointment_date).slice(0, 10)
        : "",
      appointment_time: appointment.appointment_time
        ? String(appointment.appointment_time).slice(0, 5)
        : "",
      status: appointment.status || "En attente",
      reason: appointment.reason || "",
      notes: appointment.notes || "",
    });

    setError("");
    setShowForm(true);

    if (canManage) {
      await fetchFormData();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    try {
      if (isDoctor && editingAppointment) {
        await api.put(
          `/appointments/${editingAppointment.id}`,
          {
            status: form.status,
            notes: form.notes,
          }
        );
      } else {
        const payload = {
          ...form,
          patient_id: Number(form.patient_id),
          doctor_id: Number(form.doctor_id),
        };

        if (editingAppointment) {
          await api.put(
            `/appointments/${editingAppointment.id}`,
            payload
          );
        } else {
          await api.post("/appointments", payload);
        }
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingAppointment(null);
      setLoading(true);

      await fetchAppointments();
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

  const handleDelete = async (appointment) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer ce rendez-vous ?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/appointments/${appointment.id}`);

      setLoading(true);
      await fetchAppointments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de supprimer ce rendez-vous."
      );
    }
  };

  const filteredAppointments = appointments.filter(
    (appointment) =>
      `${appointment.patient?.first_name || ""} ${
        appointment.patient?.last_name || ""
      } ${appointment.doctor?.first_name || ""} ${
        appointment.doctor?.last_name || ""
      } ${appointment.status || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des rendez-vous</h1>
          <p>
            Consultez et suivez les rendez-vous de la clinique.
          </p>
        </div>

        {canManage && (
          <button
            className="add-button"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Nouveau rendez-vous
          </button>
        )}
      </header>

      {showForm && canEdit && (
        <section className="management-card appointment-form-card">
          <div className="management-toolbar">
            <h2>
              {editingAppointment
                ? "Modifier le rendez-vous"
                : "Ajouter un rendez-vous"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingAppointment(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="appointment-form"
          >
            {(!isDoctor || !editingAppointment) && (
              <>
                <div className="form-group">
                  <label>Patient</label>

                  <select
                    name="patient_id"
                    value={form.patient_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Choisir un patient
                    </option>

                    {patients.map((patient) => (
                      <option
                        key={patient.id}
                        value={patient.id}
                      >
                        {patient.first_name} {patient.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Médecin</label>

                  <select
                    name="doctor_id"
                    value={form.doctor_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Choisir un médecin
                    </option>

                    {doctors.map((doctor) => (
                      <option
                        key={doctor.id}
                        value={doctor.id}
                      >
                        Dr. {doctor.first_name}{" "}
                        {doctor.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Date</label>

                  <input
                    type="date"
                    name="appointment_date"
                    value={form.appointment_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Heure</label>

                  <input
                    type="time"
                    name="appointment_time"
                    value={form.appointment_time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Statut</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="En attente">
                  En attente
                </option>
                <option value="Confirmé">Confirmé</option>
                <option value="Terminé">Terminé</option>
                <option value="Annulé">Annulé</option>
              </select>
            </div>

            {canManage && (
              <div className="form-group">
                <label>Motif</label>

                <input
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                />
              </div>
            )}

            <div className="form-group full-width">
              <label>Notes</label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows="3"
              />
            </div>

            {error && (
              <p className="management-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="add-button"
              disabled={saving}
            >
              {saving
                ? "Enregistrement..."
                : editingAppointment
                  ? "Enregistrer les modifications"
                  : "Ajouter le rendez-vous"}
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
            <CalendarDays size={22} />
            <h2>Liste des rendez-vous</h2>
          </div>

          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Rechercher un rendez-vous..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="management-message">
            Chargement...
          </p>
        ) : (
          <div className="table-container">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Médecin</th>
                  <th>Date</th>
                  <th>Heure</th>
                  <th>Statut</th>
                  {canEdit && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>
                        {appointment.patient?.first_name}{" "}
                        {appointment.patient?.last_name}
                      </td>

                      <td>
                        Dr. {appointment.doctor?.first_name}{" "}
                        {appointment.doctor?.last_name}
                      </td>

                      <td>
                        {appointment.appointment_date
                          ? String(
                              appointment.appointment_date
                            ).slice(0, 10)
                          : "—"}
                      </td>

                      <td>
                        {appointment.appointment_time
                          ? String(
                              appointment.appointment_time
                            ).slice(0, 5)
                          : "—"}
                      </td>

                      <td>{appointment.status || "—"}</td>

                      {canEdit && (
                        <td>
                          <div className="user-actions">
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() =>
                                openEditForm(appointment)
                              }
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>

                            {role === "Admin" && (
                              <button
                                type="button"
                                className="delete-action"
                                onClick={() =>
                                  handleDelete(appointment)
                                }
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
                      colSpan={canEdit ? 6 : 5}
                      className="empty-message"
                    >
                      Aucun rendez-vous trouvé.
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

export default Appointments;
