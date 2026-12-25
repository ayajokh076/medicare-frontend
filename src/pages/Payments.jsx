import { useEffect, useState } from "react";
import {
  Search,
  CreditCard,
  Plus,
  X,
  Pencil,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Payments() {
  const { user } = useAuth();
  const isAdmin = user?.role?.name === "Admin";
  const canManage = ["Admin", "Réceptionniste"].includes(user?.role?.name);

  const emptyForm = {
    invoice_id: "",
    amount: "",
    payment_method: "Espèces",
    payment_date: "",
    reference: "",
    notes: "",
  };

  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPayments = async () => {
    try {
      const response = await api.get("/payments");
      const data = response.data;
      setPayments(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les paiements.");
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoices = async () => {
    try {
      const response = await api.get("/invoices");
      const data = response.data;
      setInvoices(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les factures.");
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateForm = async () => {
    setEditingPayment(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
    await fetchInvoices();
  };

  const openEditForm = async (payment) => {
    setEditingPayment(payment);

    setForm({
      invoice_id: String(payment.invoice_id || ""),
      amount: payment.amount ?? "",
      payment_method: payment.payment_method || "Espèces",
      payment_date: payment.payment_date
        ? String(payment.payment_date).slice(0, 10)
        : "",
      reference: payment.reference || "",
      notes: payment.notes || "",
    });

    setError("");
    setShowForm(true);
    await fetchInvoices();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
        invoice_id: Number(form.invoice_id),
        amount: Number(form.amount),
        reference: form.reference || null,
        notes: form.notes || null,
      };

      if (editingPayment) {
        await api.put(
          `/payments/${editingPayment.id}`,
          payload
        );
      } else {
        await api.post("/payments", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingPayment(null);
      setLoading(true);
      await fetchPayments();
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

  const getPatientName = (payment) => {
    const patient = payment.invoice?.patient;

    return patient
      ? `${patient.first_name || ""} ${patient.last_name || ""}`.trim()
      : "—";
  };

  const filteredPayments = payments.filter((payment) =>
    `${payment.invoice?.invoice_number || ""} ${getPatientName(payment)} ${payment.payment_method || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des paiements</h1>
          <p>Consultez et gérez les paiements de la clinique.</p>
        </div>

        {canManage && (
          <button className="add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Nouveau paiement
          </button>
        )}
      </header>

      {showForm && canManage && (
        <section className="management-card payment-form-card">
          <div className="management-toolbar">
            <h2>
              {editingPayment
                ? "Modifier le paiement"
                : "Enregistrer un paiement"}
            </h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingPayment(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="payment-form">
            <div className="form-group full-width">
              <label>Facture</label>
              <select
                name="invoice_id"
                value={form.invoice_id}
                onChange={handleChange}
                required
              >
                <option value="">Choisir une facture</option>

                {invoices.map((invoice) => (
                  <option key={invoice.id} value={invoice.id}>
                    {invoice.invoice_number} —{" "}
                    {invoice.patient?.first_name}{" "}
                    {invoice.patient?.last_name} —{" "}
                    {invoice.amount} MAD
                  </option>
                ))}
              </select>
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
              <label>Méthode de paiement</label>
              <select
                name="payment_method"
                value={form.payment_method}
                onChange={handleChange}
                required
              >
                <option value="Espèces">Espèces</option>
                <option value="Carte bancaire">Carte bancaire</option>
                <option value="Virement">Virement</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date de paiement</label>
              <input
                type="date"
                name="payment_date"
                value={form.payment_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Référence</label>
              <input
                name="reference"
                value={form.reference}
                onChange={handleChange}
                placeholder="Référence du paiement"
              />
            </div>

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
              <p className="management-error">{error}</p>
            )}

            <button
              type="submit"
              className="add-button"
              disabled={saving}
            >
              {saving
                ? "Enregistrement..."
                : editingPayment
                  ? "Enregistrer les modifications"
                  : "Enregistrer le paiement"}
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
            <CreditCard size={22} />
            <h2>Liste des paiements</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher un paiement..."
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
                  <th>Facture</th>
                  <th>Patient</th>
                  <th>Montant</th>
                  <th>Méthode</th>
                  <th>Date</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredPayments.length > 0 ? (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.invoice?.invoice_number || "—"}</td>
                      <td>{getPatientName(payment)}</td>
                      <td>{payment.amount ?? "—"} MAD</td>
                      <td>{payment.payment_method || "—"}</td>
                      <td>
                        {payment.payment_date
                          ? String(payment.payment_date).slice(0, 10)
                          : "—"}
                      </td>

                      {canManage && (
                        <td>
                          <div className="user-actions">
                            <button
                              type="button"
                              className="edit-action"
                              onClick={() => openEditForm(payment)}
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
                      colSpan={canManage ? 6 : 5}
                      className="empty-message"
                    >
                      Aucun paiement trouvé.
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

export default Payments;
