import { useEffect, useState } from "react";
import { supabase } from "@/services/supabase";
import { useAuth } from "@/hooks/useAuth";

type Notification = {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

const AlertsPage = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Notification[]>([]);

  useEffect(() => {
    const loadAlerts = async () => {
      if (!user) return;

      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) setAlerts(data);
    };

    loadAlerts();
  }, [user]);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Alerts</h1>

      {alerts.length === 0 && <p>No alerts.</p>}

      {alerts.map((a) => (
        <div
          key={a.id}
          style={{
            border: "1px solid #ddd",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h3>{a.title}</h3>
          <p>{a.message}</p>
          <small>{new Date(a.created_at).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
};

export default AlertsPage;