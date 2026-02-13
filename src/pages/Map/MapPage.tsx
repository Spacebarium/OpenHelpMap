import { MapContainer, TileLayer, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";

import { useRequests } from "../../hooks/useRequests";
import { useOffers } from "../../hooks/useOffers";

import RequestMarker from "../../components/map/RequestMarker";
import OfferMarker from "../../components/map/OfferMarker";

import UserLocation from "../../components/map/UserLocation";
import RadiusControl from "../../components/map/RadiusControl";
import { getDistanceKm } from "../../components/map/distance";

import "./MapPage.module.css";

export default function MapPage() {
    const { requests, loading: reqLoading, error: reqError } = useRequests();
    const { offers, loading: offLoading, error: offError } = useOffers();
    const isLoading = reqLoading || offLoading;
    const errorMessage = reqError || offError;

    const [userPos, setUserPos] = useState<[number, number] | null>(null);
    const [radius, setRadius] = useState(5);

    // const withinRadius = (lat: number, lng: number) => {
    //     if (!userPos) return true;
    //     return getDistanceKm(userPos[0], userPos[1], lat, lng) <= radius;
    // };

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
        <div style={{ height: "100vh", width: "100vw" }}>
            <MapContainer
                center={[3.139, 101.6869]}
                zoom={12}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* <UserLocation setUserPos={setUserPos} />

                {userPos && (
                    <Marker position={userPos}>
                        <Popup>📍 You are here</Popup>
                    </Marker>
                )} */}

                {requests.map((request) => (
                    <RequestMarker key={request.id} data={request} />
                ))}

                {offers.map((offer) => (
                    <OfferMarker key={offer.id} data={offer} />
                ))}

                {/* <RadiusControl radius={radius} setRadius={setRadius} /> */}
            </MapContainer>
        </div>
    );
}
