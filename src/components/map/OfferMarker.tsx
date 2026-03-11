import { CircleMarker } from "react-leaflet";
import type { Offer } from "../../types/app";

interface Props {
    data: Offer;
    onSelect: (offer: Offer) => void;
}

export default function OfferMarker({ data, onSelect }: Props) {
    if (!data.location?.coordinates) return null;

    const [lng, lat] = data.location.coordinates;

    return (
        <CircleMarker
            center={[lat, lng]}
            radius={10}
            pathOptions={{
                color: "#3b82f6",
                fillColor: "#3b82f6",
                fillOpacity: 0.7,
                weight: 1,
            }}
            eventHandlers={{
                click: () => onSelect(data),
            }}
        ></CircleMarker>
    );
}
