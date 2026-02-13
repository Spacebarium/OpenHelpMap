type Props = {
    radius: number;
    setRadius: (r: number) => void;
};

export default function RadiusControl({ radius, setRadius }: Props) {
    return (
        <div
            style={{
                position: "absolute",
                bottom: 20,
                left: 20,
                background: "white",
                padding: "10px",
                borderRadius: "8px",
                zIndex: 1000,
            }}
        >
            <strong>Radius: {radius} km</strong>
            <input
                type="range"
                min={5}
                max={10}
                step={1}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
            />
        </div>
    );
}
