import { useState, useRef } from "react";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./MapPage.module.css";

import { useRequests } from "../../hooks/useRequests";
import { useOffers } from "../../hooks/useOffers";
import RequestMarker from "../../components/map/RequestMarker";
import OfferMarker from "../../components/map/OfferMarker";
import CreatePostModal from "../../components/forms/CreatePostModal";
import Toast from "../../components/ui/Toast";
import BottomSheet from "../../components/map/BottomSheet";
import type { Request } from "../../types/app";
import type { Offer } from "../../types/app";
import type { SnapPoint } from "../../components/map/BottomSheet";

type AppMode = "view" | "targeting" | "filling_form" | "viewing_detail";
type PostType = "request" | "offer" | null;

const DEFAULT_CENTER: [number, number] = [3.139, 101.6869];
const DEFAULT_ZOOM = 13;

function MapEventHandler({
    onMoveEnd,
    onZoomEnd,
}: {
    onMoveEnd: () => void;
    onZoomEnd: () => void;
}) {
    useMapEvents({
        moveend: onMoveEnd,
        zoomend: onZoomEnd,
    });
    return null;
}

export default function MapPage() {
    const initialCenter: [number, number] =
        JSON.parse(sessionStorage.getItem("map:center") ?? "null") ?? DEFAULT_CENTER;
    const initialZoom = Number(sessionStorage.getItem("map:zoom")) || DEFAULT_ZOOM;

    const [mode, setMode] = useState<AppMode>("view");
    const [postType, setPostType] = useState<PostType>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [selectedCoords, setCoords] = useState<[number, number] | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
    const [snap, setSnap] = useState<SnapPoint>("collapsed");
    const mapRef = useRef<L.Map | null>(null);

    const { requests, createRequest, loading: reqLoading, error: reqError } = useRequests();
    const { offers, createOffer, loading: offLoading, error: offError } = useOffers();
    const isLoading = reqLoading || offLoading;
    const errorMessage = reqError || offError;

    const handleMoveEnd = () => {
        if (mapRef.current) {
            const { lat, lng } = mapRef.current.getCenter();
            const newCenter: [number, number] = [lat, lng];
            sessionStorage.setItem("map:center", JSON.stringify(newCenter));
        }
    };

    const handleZoomEnd = () => {
        if (mapRef.current) {
            const newZoom = mapRef.current.getZoom();
            sessionStorage.setItem("map:zoom", String(newZoom));
        }
    };

    const handleDeselect = () => {
        setSelectedRequest(null);
        setSelectedOffer(null);
        setSnap("collapsed");
        setMode("view");
    };

    return (
        <div style={{ height: "100%", width: "100%", position: "relative" }}>
            {isLoading && <Toast type="loading" message="Loading map data..." />}
            {errorMessage && <Toast type="error" message={errorMessage} />}
            {!isLoading && requests.length === 0 && offers.length === 0 && (
                <Toast type="info" message="No active posts in this area." />
            )}

            <MapContainer
                center={initialCenter}
                zoom={initialZoom}
                style={{ height: "100%", width: "100%" }}
                ref={mapRef}
            >
                <MapEventHandler onMoveEnd={handleMoveEnd} onZoomEnd={handleZoomEnd} />
                <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {requests.map((r) => (
                    <RequestMarker
                        key={r.id}
                        data={r}
                        onSelect={(request) => {
                            setSelectedRequest(request);
                            setSelectedOffer(null);
                            setSnap("partial");

                            const [lng, lat] = request.location.coordinates;
                            mapRef.current?.flyTo([lat, lng], mapRef.current.getZoom(), {
                                duration: 0.25,
                            });
                        }}
                    />
                ))}
                {offers.map((o) => (
                    <OfferMarker
                        key={o.id}
                        data={o}
                        onSelect={(offer) => {
                            setSelectedRequest(null);
                            setSelectedOffer(offer);
                            setSnap("partial");

                            const [lng, lat] = offer.location.coordinates;
                            mapRef.current?.flyTo([lat, lng], mapRef.current.getZoom(), {
                                duration: 0.25,
                            });
                        }}
                    />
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
                                    Offer Help
                                </button>
                                <button
                                    className={styles.miniFab}
                                    onClick={() => {
                                        setPostType("request");
                                        setMode("targeting");
                                        setIsMenuOpen(false);
                                    }}
                                >
                                    Request Help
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
                                    const mapCenter = mapRef.current.getCenter();
                                    setCoords([mapCenter.lat, mapCenter.lng]);
                                    setMode("filling_form");
                                }
                            }}
                        >
                            Confirm Location
                        </button>
                    </div>
                )}

                {mode === "filling_form" && selectedCoords && postType && (
                    <CreatePostModal
                        type={postType}
                        coords={selectedCoords}
                        createRequest={createRequest}
                        createOffer={createOffer}
                        // The modal needs a way to close itself (e.g., if the user clicks 'Cancel' inside the form)
                        onClose={() => {
                            setMode("view");
                            setCoords(null);
                            setPostType(null);
                        }}
                        onSuccess={() => {
                            setMode("view");
                            setCoords(null);
                            setPostType(null);
                        }}
                    />
                )}

                <BottomSheet
                    snap={snap}
                    onSnapChange={setSnap}
                    requests={requests}
                    offers={offers}
                    selectedRequest={selectedRequest}
                    selectedOffer={selectedOffer}
                    onDeselect={handleDeselect}
                />
            </div>
        </div>
    );
}
