import { Marker, Popup } from "react-leaflet";
import "../../styles/map.css";
import type { MapItem } from "./mockData";

type Props = {
  item: MapItem;
};

export default function MapPin({ item }: Props) {

  // 🔹 Simulated logged-in user role
  // Change to "user" to test restriction
  const userRole: "user" | "volunteer" = "volunteer";

  return (
    <Marker position={[item.lat, item.lng]}>
      <Popup>
        <div className="popup-container">
          <h3>{item.title}</h3>

          {item.pickup_allowed ? (
            <button className="pickup-btn">
              I’ll collect it
            </button>
          ) : userRole === "volunteer" ? (
            <button className="deliver-btn">
              I can help deliver
            </button>
          ) : (
            <p className="volunteer-note">
              Delivery assistance available for volunteers only
            </p>
          )}
        </div>
      </Popup>
    </Marker>
  );
}
