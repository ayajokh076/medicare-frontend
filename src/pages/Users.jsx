import { useEffect, useState } from "react";
import { Search, Users, Plus, X, Pencil, Trash2 } from "lucide-react";
import api from "../services/api";

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role_id: "2",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users");
      const data = response.data;
      setUsers(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError("Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateForm = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      password_confirmation: "",
      role_id: String(user.role_id || user.role?.id || "2"),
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
        name: form.name,
        email: form.email,
        role_id: Number(form.role_id),
      };

      if (form.password) {
        payload.password = form.password;
        payload.password_confirmation = form.password_confirmation;
      }

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
      } else {
        await api.post("/users", {
          ...payload,
          password: form.password,
          password_confirmation: form.password_confirmation,
        });
      }

      setShowForm(false);
      setEditingUser(null);
      setForm(emptyForm);
      setLoading(true);
      await fetchUsers();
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

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le compte de ${user.name} ?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/users/${user.id}`);
      setLoading(true);
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cet utilisateur."
      );
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""} ${user.role?.name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Gestion des utilisateurs</h1>
          <p>Gérez les comptes utilisateurs de la clinique.</p>
        </div>

        <button className="add-button" onClick={openCreateForm}>
          <Plus size={18} />
          Nouvel utilisateur
        </button>
      </header>

      {showForm && (
        <section className="management-card user-form-card">
          <div className="management-toolbar">
            <h2>{editingUser ? "Modifier l'utilisateur" : "Créer un utilisateur"}</h2>

            <button
              type="button"
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingUser(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="user-form">
            <div className="form-group">
              <label>Nom complet</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Rôle</label>
              <select
                name="role_id"
                value={form.role_id}
                onChange={handleChange}
                required
                disabled={editingUser?.role?.name === "Admin"}
              >
                <option value="2">Médecin</option>
                <option value="3">Réceptionniste</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                Mot de passe {editingUser && "(laisser vide pour conserver)"}
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 caractères"
                minLength="8"
                required={!editingUser}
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
                required={!editingUser && form.password !== ""}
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
                : editingUser
                  ? "Enregistrer les modifications"
                  : "Créer le compte"}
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
            <h2>Liste des utilisateurs</h2>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Rechercher un utilisateur..."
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
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>{user.name || "—"}</td>
                      <td>{user.email || "—"}</td>
                      <td>{user.role?.name || "—"}</td>
                      <td>
                        <div className="user-actions">
                          {user.role?.name !== "Admin" && (
                            <>
                              <button
                                type="button"
                                className="edit-action"
                                onClick={() => openEditForm(user)}
                                title="Modifier"
                              >
                                <Pencil size={17} />
                              </button>

                              <button
                                type="button"
                                className="delete-action"
                                onClick={() => handleDelete(user)}
                                title="Supprimer"
                              >
                                <Trash2 size={17} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty-message">
                      Aucun utilisateur trouvé.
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

export default UsersPage;
