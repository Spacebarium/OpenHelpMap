import { useState, useRef } from "react";
import { MapContainer, TileLayer, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./MapPage.module.css";

import { useRequests } from "../../hooks/useRequests";
import { useOffers } from "../../hooks/useOffers";
import RequestMarker from "../../components/map/RequestMarker";
import OfferMarker from "../../components/map/OfferMarker";

type AppMode = "view" | "targeting";
type PostType = "request" | "offer" | null;

export default function MapPage() {
    const [center] = useState<[number, number]>([3.139, 101.6869]);
    const [mode, setMode] = useState<AppMode>("view");
    const [postType, setPostType] = useState<PostType>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const mapRef = useRef<L.Map | null>(null);

    const { requests, loading: reqLoading, error: reqError } = useRequests();
    const { offers, loading: offLoading, error: offError } = useOffers();
    const isLoading = reqLoading || offLoading;
    const errorMessage = reqError || offError;

    if (isLoading) {
        return (
            <div style={{ padding: 20, textAlign: "center" }}>
                <h2>Loading Map Data...</h2>
                <p>Fetching requests and offers nearby.</p>
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div style={{ padding: 20, color: "red", textAlign: "center" }}>
                <h2>Error Loading Map</h2>
                <p>{errorMessage}</p>
            </div>
        );
    }

    return (
        <div style={{ height: "100%", width: "100%", position: "relative" }}>
            <MapContainer
                center={center}
                zoom={12}
                style={{ height: "100%", width: "100%" }}
                ref={mapRef}
            >
                <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {requests.map((r) => (
                    <RequestMarker key={r.id} data={r} />
                ))}
                {offers.map((o) => (
                    <OfferMarker key={o.id} data={o} />
                ))}
            </MapContainer>

            <div className={styles.uiLayer}>
                {mode === "targeting" && <div className={styles.crosshair}>+</div>}

                {mode === "view" && (
                    <div className={styles.speedDialContainer}>
                        <button
                            className={styles.mainFab}
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? "×" : "+"}
                        </button>

                        {isMenuOpen && (
                            <>
                                <button
                                    className={styles.miniFab}
                                    onClick={() => {
                                        setPostType("offer");
                                        setMode("targeting");
                                        setIsMenuOpen(false);
                                    }}
                                >
                                    Offer<br></br>Help
                                </button>
                                <button
                                    className={styles.miniFab}
                                    onClick={() => {
                                        setPostType("request");
                                        setMode("targeting");
                                        setIsMenuOpen(false);
                                    }}
                                >
                                    Request<br></br>Help
                                </button>
                            </>
                        )}
                    </div>
                )}

                {mode === "targeting" && (
                    <div className={styles.centerActionContainer}>
                        <button
                            className={styles.cancelBtn}
                            onClick={() => {
                                setMode("view");
                                setPostType(null);
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            className={styles.confirmBtn}
                            onClick={() => {
                                if (mapRef.current) {
                                    const center = mapRef.current.getCenter();
                                    console.log(`Locked ${postType} at:`, center);
                                    setMode("view");
                                }
                            }}
                        >
                            Confirm Location
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
