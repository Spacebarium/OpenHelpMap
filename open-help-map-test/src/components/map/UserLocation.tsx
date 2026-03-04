import { useEffect } from "react";
import { Marker, Popup, useMap } from "react-leaflet";

type Props = {
    setUserPos: (pos: [number, number]) => void;
};

export default function UserLocation({ setUserPos }: Props) {
    const map = useMap();

    useEffect(() => {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
                setUserPos(coords);
                map.setView(coords, 14);
            },
            (err) => {
                console.error("GPS error:", err);
            },
        );
    }, [map, setUserPos]);

    return null;
}
