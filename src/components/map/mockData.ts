export type MapItem = {
  id: number;
  title: string;
  lat: number;
  lng: number;
  pickup_allowed: boolean;
};


export const requests: MapItem[] = [
  { id: 1, title: "Food Assistance", lat: 3.1405, lng: 101.6877, pickup_allowed: true },
  { id: 2, title: "Medical Supplies", lat: 3.1302, lng: 101.6953, pickup_allowed: false },
];

export const offers: MapItem[] = [
  { id: 3, title: "Free Meals", lat: 3.1501, lng: 101.6823, pickup_allowed: true },
  { id: 4, title: "Clothes Donation", lat: 3.1358, lng: 101.6754, pickup_allowed: false },
];
