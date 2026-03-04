import { useState, useRef } from "react";
import { MapContainer, TileLayer, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./MapPage.module.css";

import { useRequests } from "../../hooks/useRequests";
import { useOffers } from "../../hooks/useOffers";
import RequestMarker from "../../components/map/RequestMarker";
import OfferMarker from "../../components/map/OfferMarker";
import CreatePostModal from "../../components/forms/CreatePostModal";

type AppMode = "view" | "targeting" | "filling_form";
type PostType = "request" | "offer" | null;

export default function MapPage() {
    const [center] = useState<[number, number]>([3.139, 101.6869]);
    const [mode, setMode] = useState<AppMode>("view");
    const [postType, setPostType] = useState<PostType>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [draftCoords, setDraftCoords] = useState<[number, number] | null>(null);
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
        <div className={styles.mapWrapper}>
            <div className={styles.header}>
                <h2 className={styles.headerTitle}>Map</h2>
            </div>
            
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
                                        Offer<br />Help
                                    </button>
                                    <button
                                        className={styles.miniFab}
                                        onClick={() => {
                                            setPostType("request");
                                            setMode("targeting");
                                            setIsMenuOpen(false);
                                        }}
                                    >
                                        Request<br />Help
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
                                        setDraftCoords([center.lat, center.lng]);
                                        setMode("filling_form");
                                    }
                                }}
                            >
                                Confirm Location
                            </button>
                        </div>
                    )}

                    {mode === "filling_form" && draftCoords && postType && (
                        <CreatePostModal
                            type={postType}
                            coords={draftCoords}
                            // The modal needs a way to close itself (e.g., if the user clicks 'Cancel' inside the form)
                            onClose={() => {
                                setMode("view");
                                setDraftCoords(null);
                                setPostType(null);
                            }}
                            // The modal needs a way to tell the map "I successfully saved data, refresh your pins!"
                            onSuccess={() => {
                                setMode("view");
                                setDraftCoords(null);
                                setPostType(null);
                                // We will add the refresh logic here later
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
