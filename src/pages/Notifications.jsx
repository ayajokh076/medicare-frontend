import { useEffect, useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import api from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications");
      const data = response.data;

      setNotifications(
        Array.isArray(data) ? data : data.data || []
      );
    } catch (err) {
      setError("Impossible de charger les notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, read_at: new Date().toISOString() }
            : notification
        )
      );
    } catch (err) {
      setError("Impossible de modifier la notification.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          read_at: notification.read_at || new Date().toISOString(),
        }))
      );
    } catch (err) {
      setError("Impossible de modifier les notifications.");
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);

      setNotifications((previous) =>
        previous.filter((notification) => notification.id !== id)
      );
    } catch (err) {
      setError("Impossible de supprimer la notification.");
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read_at
  ).length;

  return (
    <div className="management-page">
      <header className="management-header">
        <div>
          <h1>Notifications</h1>
          <p>Consultez vos notifications et leurs statuts.</p>
        </div>

        <button
          className="add-button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={18} />
          Tout marquer comme lu
        </button>
      </header>

      <section className="management-card">
        <div className="management-title">
          <Bell size={22} />
          <h2>
            Mes notifications ({unreadCount} non lues)
          </h2>
        </div>

        {loading ? (
          <p className="management-message">Chargement...</p>
        ) : error ? (
          <p className="management-error">{error}</p>
        ) : notifications.length === 0 ? (
          <p className="management-message">
            Aucune notification disponible.
          </p>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${
                  notification.read_at ? "read" : "unread"
                }`}
              >
                <div className="notification-content">
                  <strong>
                    {notification.data?.message || "Nouvelle notification"}
                  </strong>

                  <p>
                    {notification.created_at
                      ? new Date(notification.created_at).toLocaleString("fr-FR")
                      : ""}
                  </p>
                </div>

                <div className="notification-actions">
                  {!notification.read_at && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      title="Marquer comme lu"
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => deleteNotification(notification.id)}
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Notifications;
