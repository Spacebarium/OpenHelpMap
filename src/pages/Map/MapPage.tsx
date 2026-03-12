import { useState, useRef } from "react";
import { MapContainer, TileLayer, Popup } from "react-leaflet";
import {ChevronUp, Filter} from "lucide-react"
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
    const [activeTab, setActiveTab] = useState("Requests");
    const [draftCoords, setDraftCoords] = useState<[number, number] | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const [isSheetExpanded, setIsSheetExpanded] = useState(false);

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

                {/* Smart Sort Bottom Sheet */}
            <div className={`${styles.bottomSheet} ${isSheetExpanded ? styles.expanded : styles.peek}`}>
                {/* Handle for dragging/clicking */}
                <div className={styles.sheetHandle} onClick={() => setIsSheetExpanded(!isSheetExpanded)}>
                    <div className={styles.handleBar}></div>
                </div>

                <div className={styles.sheetContent}>
                    {/* Tabs Header */}
                    <div className={styles.sheetHeader}>
                        <div className={styles.tabToggle}>
                            <button 
                                className={activeTab === "Requests" ? styles.activeToggle : ""} 
                                onClick={() => setActiveTab("Requests")}
                            >
                                Requests
                            </button>
                            <button 
                                className={activeTab === "Offers" ? styles.activeToggle : ""} 
                                onClick={() => setActiveTab("Offers")}
                            >
                                Offers
                            </button>
                        </div>
                        <Filter className={styles.filterIcon} size={20} />
                    </div>

                    {/* Scrollable List of Activities */}
                    <div className={styles.scrollList}>
                        {/* Example Activity Card */}
                        <div className={styles.activityCard}>
                            <div className={styles.cardBadges}>
                                <span className={styles.urgentBadge}>Urgent</span>
                                <span className={styles.medicalBadge}>Medical</span>
                            </div>
                            <div className={styles.cardMain}>
                                <div>
                                    <h4 className={styles.cardTitle}>Need baby formula!</h4>
                                    <p className={styles.cardMeta}>0.8km · SS14 Subang Jaya</p>
                                </div>
                                <ChevronUp className={styles.rotate90} />
                            </div>
                            <div className={styles.cardFooter}>8m ago · Azizah</div>
                        </div>
                        {/* Add more cards here... */}
                    </div>
                </div>
            </div>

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
