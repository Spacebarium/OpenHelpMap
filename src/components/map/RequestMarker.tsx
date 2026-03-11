import { CircleMarker } from "react-leaflet";
import type { Request } from "../../types/app";
import { URGENCY_COLOURS } from "../../constants/labels";
import type { RequestUrgency } from "../../constants/enums";

interface Props {
    data: Request;
    onSelect: (request: Request) => void;
}

export default function RequestMarker({ data, onSelect }: Props) {
    if (!data.location?.coordinates) return null;

    const [lng, lat] = data.location.coordinates;
    const colour = URGENCY_COLOURS[data.urgency_level as RequestUrgency];

    return (
        <CircleMarker
            center={[lat, lng]}
            radius={10}
            pathOptions={{
                color: colour,
                fillColor: colour,
                fillOpacity: 0.7,
                weight: 1,
            }}
            eventHandlers={{
                click: () => onSelect(data),
            }}
        >
        </CircleMarker>
    );
}
