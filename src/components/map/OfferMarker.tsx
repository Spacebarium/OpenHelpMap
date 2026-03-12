import { CircleMarker, Popup } from "react-leaflet";
import type { Offer } from "../../types/app";

interface Props {
    data: Offer;
}

export default function OfferMarker({ data }: Props) {
    if (!data.location || !data.location.coordinates) return null;

    const [lng, lat] = data.location.coordinates;

    return (
        <CircleMarker
            center={[lat, lng]}
            radius={10}
            pathOptions={{
                color: "blue",
                fillColor: "#3b82f6",
                fillOpacity: 0.7,
                weight: 1,
            }}
        >
            <Popup>
                <div style={{ minWidth: "150px" }}>
                    <h3 style={{ margin: "0 0 5px 0", fontSize: "16px" }}>{data.title}</h3>
                    <p style={{ margin: "0 0 10px 0", color: "#555" }}>{data.category}</p>
                    <div style={{ fontSize: "12px", marginBottom: "8px" }}>
                        {data.is_pickup_allowed ? "✅ Pickup" : "🚚 Delivery Only"}
                    </div>
                    <button
                        style={{
                            width: "100%",
                            padding: "5px",
                            backgroundColor: "#3b82f6",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                        }}
                    >
                        Contact Offer
                    </button>
                </div>
            </Popup>
        </CircleMarker>
    );
}
