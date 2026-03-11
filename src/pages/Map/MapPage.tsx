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

    const handleSelectRequest = (request: Request) => {
        setSelectedRequest(request);
        setSelectedOffer(null);
        setSnap("partial");
        const [lng, lat] = request.location.coordinates;
        mapRef.current?.flyTo([lat, lng], mapRef.current.getZoom(), { duration: 0.25 });
    };

    const handleSelectOffer = (offer: Offer) => {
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
    };

    const handleSnapChange = (newSnap: SnapPoint) => {
        setSnap(newSnap);
        if (newSnap === "expanded" || newSnap === "partial") setSpeedDialOpen(false);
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
                        onSuccess={() => {
                            setPostingStep("idle");
                            setCoords(null);
                            setPostType(null);
                        }}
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
                />
            </div>
        </div>
    );
}
