import { useEffect, useState } from "react";
import {
  Search,
  Receipt,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Invoices() {
  const { user } = useAuth();
  const isAdmin = user?.role?.name === "Admin";

  const emptyForm = {
    patient_id: "",
    appointment_id: "",
    invoice_number: "",
    amount: "",
    invoice_date: "",
    due_date: "",
    description: "",
  };

  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchInvoices = async () => {
    try {
      const response = await api.get("/invoices");
      const data = response.data;
      setInvoices(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les factures.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFormData = async () => {
    try {
      const [patientsResponse, appointmentsResponse] =
        await Promise.all([
          api.get("/patients"),
          api.get("/appointments"),
        ]);

      const patientsData = patientsResponse.data;
      const appointmentsData = appointmentsResponse.data;

      setPatients(
        Array.isArray(patientsData)
          ? patientsData
          : patientsData.data || []
      );

      setAppointments(
        Array.isArray(appointmentsData)
          ? appointmentsData
          : appointmentsData.data || []
      );
    } catch (err) {
      setError("Impossible de charger les patients et rendez-vous.");
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "patient_id" ? { appointment_id: "" } : {}),
    }));
  };

  const openCreateForm = async () => {
    setEditingInvoice(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
    await fetchFormData();
  };

  const openEditForm = async (invoice) => {
    setEditingInvoice(invoice);

    setForm({
      patient_id: String(invoice.patient_id || ""),
      appointment_id: invoice.appointment_id
        ? String(invoice.appointment_id)
        : "",
      invoice_number: invoice.invoice_number || "",
      amount: invoice.amount ?? "",
      invoice_date: invoice.invoice_date
        ? String(invoice.invoice_date).slice(0, 10)
        : "",
      due_date: invoice.due_date
        ? String(invoice.due_date).slice(0, 10)
        : "",
      description: invoice.description || "",
    });

    setError("");
    setShowForm(true);
    await fetchFormData();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
        patient_id: Number(form.patient_id),
        appointment_id: form.appointment_id
          ? Number(form.appointment_id)
          : null,
        amount: Number(form.amount),
        due_date: form.due_date || null,
      };

      if (editingInvoice) {
        await api.put(`/invoices/${editingInvoice.id}`, payload);
      } else {
        await api.post("/invoices", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingInvoice(null);
      setLoading(true);
      await fetchInvoices();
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

  const handleDelete = async (invoice) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la facture ${invoice.invoice_number} ?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/invoices/${invoice.id}`);
      setLoading(true);
      await fetchInvoices();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cette facture."
      );
    }
  };

  const getPatientName = (invoice) => {
    const patient = invoice.patient;

    return patient
      ? `${patient.first_name || ""} ${patient.last_name || ""}`.trim()
      : "—";
  };

  const filteredInvoices = invoices.filter((invoice) =>
    `${invoice.invoice_number || ""} ${getPatientName(invoice)} ${invoice.status || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const availableAppointments = appointments.filter(
    (appointment) =>
      String(appointment.patient_id) === form.patient_id &&
      (!editingInvoice ||
        !appointment.invoice ||
        appointment.id === editingInvoice.appointment_id)
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des factures</h1>
          <p>Consultez et gérez les factures de la clinique.</p>
        </div>

        {isAdmin && (
          <button className="add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Nouvelle facture
          </button>
        )}
      </header>

      {showForm && isAdmin && (
        <section className="management-card invoice-form-card">
          <div className="management-toolbar">
            <h2>
              {editingInvoice
                ? "Modifier la facture"
                : "Créer une facture"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingInvoice(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="invoice-form">
            <div className="form-group">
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

            <div className="form-group">
              <label>Rendez-vous (facultatif)</label>
              <select
                name="appointment_id"
                value={form.appointment_id}
                onChange={handleChange}
                disabled={!form.patient_id}
              >
                <option value="">Sans rendez-vous associé</option>

                {availableAppointments.map((appointment) => (
                  <option key={appointment.id} value={appointment.id}>
                    Rendez-vous #{appointment.id} -{" "}
                    {appointment.appointment_date
                      ? String(appointment.appointment_date).slice(0, 10)
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Numéro de facture</label>
              <input
                name="invoice_number"
                value={form.invoice_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Montant (MAD)</label>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Date de facture</label>
              <input
                type="date"
                name="invoice_date"
                value={form.invoice_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Date limite de paiement</label>
              <input
                type="date"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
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
                : editingInvoice
                  ? "Enregistrer les modifications"
                  : "Créer la facture"}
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
            <Receipt size={22} />
            <h2>Liste des factures</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher une facture..."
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
                  <th>Numéro</th>
                  <th>Patient</th>
                  <th>Montant</th>
                  <th>Montant payé</th>
                  <th>Statut</th>
                  <th>Date</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredInvoices.length > 0 ? (
                  filteredInvoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td>{invoice.invoice_number || "—"}</td>
                      <td>{getPatientName(invoice)}</td>
                      <td>{invoice.amount ?? "—"} MAD</td>
                      <td>{invoice.paid_amount ?? "—"} MAD</td>
                      <td>{invoice.status || "—"}</td>
                      <td>
                        {invoice.invoice_date
                          ? String(invoice.invoice_date).slice(0, 10)
                          : "—"}
                      </td>

                      {isAdmin && (
                        <td>
                          <div className="user-actions">
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() => openEditForm(invoice)}
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              className="delete-action"
                              onClick={() => handleDelete(invoice)}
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
                      colSpan={isAdmin ? 7 : 6}
                      className="empty-message"
                    >
                      Aucune facture trouvée.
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

export default Invoices;
