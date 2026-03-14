import { useState, useRef } from "react";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./MapPage.module.css";

import { useRequests } from "@/hooks/useRequests";
import { useOffers } from "@/hooks/useOffers";
import RequestMarker from "@/components/map/RequestMarker";
import OfferMarker from "@/components/map/OfferMarker";
import CreatePostModal from "@/components/forms/CreatePostModal";
import Toast from "@/components/ui/Toast";
import BottomSheet from "@/components/map/feed/BottomSheet";
import type { Request } from "@/types/app";
import type { Offer } from "@/types/app";
import type { SnapPoint } from "@/components/map/feed/BottomSheet";
import UserLocation from "@/components/map/UserLocation";
import SpeedDial from "@/components/map/SpeedDial";

type PostingStep = "idle" | "targeting" | "filling_form";
type PostType = "request" | "offer" | null;

const DEFAULT_CENTER: [number, number] = [3.139, 101.6869];
const DEFAULT_ZOOM = 13;

const initialCenter: [number, number] =
    JSON.parse(sessionStorage.getItem("map:center") ?? "null") ?? DEFAULT_CENTER;
const initialZoom = Number(sessionStorage.getItem("map:zoom")) || DEFAULT_ZOOM;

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
    const [postingStep, setPostingStep] = useState<PostingStep>("idle");
    const [postType, setPostType] = useState<PostType>(null);
    const [selectedCoords, setCoords] = useState<[number, number] | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
    const [snap, setSnap] = useState<SnapPoint>("collapsed");
    const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
    const [speedDialOpen, setSpeedDialOpen] = useState(false);
    const mapRef = useRef<L.Map | null>(null);

    const {
        requests,
        createRequest,
        fetchRequests,
        loading: reqLoading,
        error: reqError,
    } = useRequests();
    const { offers, createOffer, fetchOffers, loading: offLoading, error: offError } = useOffers();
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

    const handleSelectRequest = (request: Request) => {
        setSpeedDialOpen(false);
        setSelectedRequest(request);
        setSelectedOffer(null);
        setSnap("partial");
        const [lng, lat] = request.location.coordinates;
        mapRef.current?.flyTo([lat, lng], mapRef.current.getZoom(), { duration: 0.25 });
    };

    const handleSelectOffer = (offer: Offer) => {
        setSpeedDialOpen(false);
        setSelectedOffer(offer);
        setSelectedRequest(null);
        setSnap("partial");
        const [lng, lat] = offer.location.coordinates;
        mapRef.current?.flyTo([lat, lng], mapRef.current.getZoom(), { duration: 0.25 });
    };

    const handleDeselect = () => {
        setSelectedRequest(null);
        setSelectedOffer(null);
        setSnap("collapsed");
    };

    const handleBackToFeed = () => {
        setSelectedRequest(null);
        setSelectedOffer(null);
    };

    const handleSpeedDialOpen = (open: boolean) => {
        setSpeedDialOpen(open);
        if (open) setSnap("collapsed");
        setSelectedRequest(null);
        setSelectedOffer(null);
    };

    const handleSnapChange = (newSnap: SnapPoint) => {
        setSnap(newSnap);
        if (newSnap === "expanded" || newSnap === "partial") setSpeedDialOpen(false);
    };

    const handleTaskSuccess = () => {
        fetchRequests(false);
        fetchOffers(false);
        handleBackToFeed();
    };

    const handlePostSuccess = () => {
        setPostingStep("idle");
        setCoords(null);
        setPostType(null);
        fetchRequests(false);
        fetchOffers(false);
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
                <UserLocation setUserPos={setUserLocation} />
                <MapEventHandler onMoveEnd={handleMoveEnd} onZoomEnd={handleZoomEnd} />
                <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {requests.map((r) => (
                    <RequestMarker key={r.id} data={r} onSelect={handleSelectRequest} />
                ))}
                {offers.map((o) => (
                    <OfferMarker key={o.id} data={o} onSelect={handleSelectOffer} />
                ))}
            </MapContainer>

            {import.meta.env.DEV && (
                <div
                    style={{
                        position: "fixed",
                        top: 8,
                        left: 8,
                        background: "rgba(0,0,0,0.6)",
                        color: "#fff",
                        fontSize: 11,
                        fontFamily: "monospace",
                        padding: "6px 10px",
                        borderRadius: 6,
                        zIndex: 9999,
                        pointerEvents: "none",
                        lineHeight: 1.8,
                    }}
                >
                    <div>snap: {snap}</div>
                    <div>postingStep: {postingStep}</div>
                    <div>speedDialOpen: {String(speedDialOpen)}</div>
                    <div>selectedRequest: {selectedRequest?.id ?? "null"}</div>
                    <div>selectedOffer: {selectedOffer?.id ?? "null"}</div>
                </div>
            )}

            <div className={styles.uiLayer}>
                {postingStep === "targeting" && <div className={styles.crosshair}>+</div>}

                {postingStep === "idle" && (
                    <SpeedDial
                        isOpen={speedDialOpen}
                        onOpenChange={handleSpeedDialOpen}
                        onSelectType={(type) => {
                            setPostType(type);
                            setPostingStep("targeting");
                        }}
                    />
                )}

                {postingStep === "targeting" && (
                    <div className={styles.centerActionContainer}>
                        <button
                            className={styles.cancelBtn}
                            onClick={() => {
                                setPostingStep("idle");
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
                                    setPostingStep("filling_form");
                                }
                            }}
                        >
                            Confirm Location
                        </button>
                    </div>
                )}

                {postingStep === "filling_form" && selectedCoords && postType && (
                    <CreatePostModal
                        type={postType}
                        coords={selectedCoords}
                        createRequest={createRequest}
                        createOffer={createOffer}
                        onClose={() => {
                            setPostingStep("idle");
                            setCoords(null);
                            setPostType(null);
                        }}
                        onSuccess={handlePostSuccess}
                    />
                )}

                <BottomSheet
                    snap={snap}
                    requests={requests}
                    offers={offers}
                    selectedRequest={selectedRequest}
                    selectedOffer={selectedOffer}
                    userLocation={userLocation}
                    onSnapChange={handleSnapChange}
                    onSelectRequest={handleSelectRequest}
                    onSelectOffer={handleSelectOffer}
                    onDeselect={handleDeselect}
                    onBackToFeed={handleBackToFeed}
                    onTaskSuccess={handleTaskSuccess}
                />
            </div>
        </div>
    );
}
