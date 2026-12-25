import { useEffect, useState } from "react";
import {
  Search,
  FileText,
  Plus,
  X,
  Pencil,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function MedicalRecords() {
  const { user } = useAuth();

  const role = user?.role?.name;
  const canManage = role === "Admin" || role === "Médecin";
  const isAdmin = role === "Admin";

  const emptyForm = {
    patient_id: "",
    medical_history: "",
    allergies: "",
    chronic_diseases: "",
    current_medications: "",
    notes: "",
  };

  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchRecords = async () => {
    try {
      const response = await api.get("/medical-records");
      const data = response.data;
      setRecords(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les dossiers médicaux.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await api.get("/patients");
      const data = response.data;

      setPatients(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les patients.");
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateForm = async () => {
    setEditingRecord(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
    await fetchPatients();
  };

  const openEditForm = async (record) => {
    setEditingRecord(record);

    setForm({
      patient_id: String(record.patient_id || ""),
      medical_history: record.medical_history || "",
      allergies: record.allergies || "",
      chronic_diseases: record.chronic_diseases || "",
      current_medications: record.current_medications || "",
      notes: record.notes || "",
    });

    setError("");
    setShowForm(true);

    if (isAdmin) {
      await fetchPatients();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        medical_history: form.medical_history,
        allergies: form.allergies,
        chronic_diseases: form.chronic_diseases,
        current_medications: form.current_medications,
        notes: form.notes,
      };

      if (!editingRecord || isAdmin) {
        payload.patient_id = Number(form.patient_id);
      }

      if (editingRecord) {
        await api.put(
          `/medical-records/${editingRecord.id}`,
          payload
        );
      } else {
        await api.post("/medical-records", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingRecord(null);
      setLoading(true);
      await fetchRecords();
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

  const getPatientName = (record) => {
    const patient = record.patient;

    return patient
      ? `${patient.first_name || ""} ${patient.last_name || ""}`.trim()
      : "—";
  };

  const filteredRecords = records.filter((record) =>
    `${getPatientName(record)} ${record.notes || ""} ${record.allergies || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Dossiers médicaux</h1>
          <p>Consultez et gérez les dossiers médicaux des patients autorisés.</p>
        </div>

        {canManage && (
          <button className="add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Nouveau dossier
          </button>
        )}
      </header>

      {showForm && canManage && (
        <section className="management-card medical-record-form-card">
          <div className="management-toolbar">
            <h2>
              {editingRecord
                ? "Modifier le dossier médical"
                : "Créer un dossier médical"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingRecord(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="medical-record-form">
            {(!editingRecord || isAdmin) && (
              <div className="form-group full-width">
                <label>Patient</label>
                <select
                  name="patient_id"
                  value={form.patient_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choisir un patient</option>

                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.first_name} {patient.last_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Antécédents médicaux</label>
              <textarea
                name="medical_history"
                value={form.medical_history}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Allergies</label>
              <textarea
                name="allergies"
                value={form.allergies}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Maladies chroniques</label>
              <textarea
                name="chronic_diseases"
                value={form.chronic_diseases}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Médicaments actuels</label>
              <textarea
                name="current_medications"
                value={form.current_medications}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-group full-width">
              <label>Notes médicales</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows="4"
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
                : editingRecord
                  ? "Enregistrer les modifications"
                  : "Créer le dossier"}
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
            <FileText size={22} />
            <h2>Liste des dossiers médicaux</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher un dossier..."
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
                  <th>Allergies</th>
                  <th>Maladies chroniques</th>
                  <th>Notes médicales</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td>{getPatientName(record)}</td>
                      <td>{record.allergies || "—"}</td>
                      <td>{record.chronic_diseases || "—"}</td>
                      <td>{record.notes || "—"}</td>

                      {canManage && (
                        <td>
                          <div className="user-actions">
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() => openEditForm(record)}
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>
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
                      Aucun dossier médical trouvé.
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

export default MedicalRecords;
