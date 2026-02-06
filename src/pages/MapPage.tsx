import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
} from "react-leaflet";
import { useState } from "react";
import UserLocation from "../components/map/UserLocation";
import RadiusControl from "../components/map/RadiusControl";
import { requests, offers } from "../components/map/mockData";
import { getDistanceKm } from "../components/map/distance";
import "leaflet/dist/leaflet.css";

export default function MapPage() {
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [radius, setRadius] = useState(5);

  const withinRadius = (lat: number, lng: number) => {
    if (!userPos) return true;
    return getDistanceKm(userPos[0], userPos[1], lat, lng) <= radius;
  };

  return (
    <MapContainer
      center={[3.139, 101.6869]}
      zoom={12}
      style={{ height: "100vh", width: "100vw" }}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <UserLocation setUserPos={setUserPos} />

      {userPos && (
        <Marker position={userPos}>
          <Popup>📍 You are here</Popup>
        </Marker>
      )}

      {requests
        .filter((r) => withinRadius(r.lat, r.lng))
        .map((r) => (
          <CircleMarker
            key={r.id}
            center={[r.lat, r.lng]}
            radius={8}
            pathOptions={{ color: "red", fillColor: "red", fillOpacity: 0.8 }}
          >
            <Popup>🔴 {r.title}</Popup>
          </CircleMarker>
        ))}

      {offers
        .filter((o) => withinRadius(o.lat, o.lng))
        .map((o) => (
          <CircleMarker
            key={o.id}
            center={[o.lat, o.lng]}
            radius={8}
            pathOptions={{ color: "blue", fillColor: "blue", fillOpacity: 0.8 }}
          >
            <Popup>🔵 {o.title}</Popup>
          </CircleMarker>
        ))}

      <RadiusControl radius={radius} setRadius={setRadius} />
    </MapContainer>
  );
}
