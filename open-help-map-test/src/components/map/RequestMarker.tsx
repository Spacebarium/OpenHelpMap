import { CircleMarker, Popup } from "react-leaflet";
import type { Request } from "../../types/app";

interface Props {
    data: Request;
}

export default function RequestMarker({ data }: Props) {
    if (!data.location || !data.location.coordinates) return null;

    const [lng, lat] = data.location.coordinates;

    return (
        <CircleMarker
            center={[lat, lng]}
            radius={10}
            pathOptions={{
                color: "red",
                fillColor: "#ef4444",
                fillOpacity: 0.7,
                weight: 1,
            }}
        >
            <Popup>
                <div style={{ minWidth: "150px" }}>
                    <h3 style={{ margin: "0 0 5px 0", fontSize: "16px" }}>{data.title}</h3>
                    <p style={{ margin: "0 0 10px 0", color: "#555" }}>
                        {data.category} •{" "}
                        <span style={{ textTransform: "capitalize" }}>{data.urgency_level}</span>
                    </p>

                    {/* FUTURE: This is where the "Help" button goes */}
                    <button
                        style={{
                            width: "100%",
                            padding: "5px",
                            backgroundColor: "#ef4444",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                        }}
                        onClick={() => console.log("Open Details for", data.id)}
                    >
                        View Details
                    </button>
                </div>
            </Popup>
        </CircleMarker>
    );
}
