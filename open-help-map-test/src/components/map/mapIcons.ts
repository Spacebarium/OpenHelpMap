import L from "leaflet";

const baseStyle = `
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 3px solid white;
`;

export const requestIcon = L.divIcon({
    className: "",
    html: `<div style="${baseStyle} background: red;"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
});

export const offerIcon = L.divIcon({
    className: "",
    html: `<div style="${baseStyle} background: blue;"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
});
