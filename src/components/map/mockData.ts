export type MapItem = {
  id: number;
  title: string;
  lat: number;
  lng: number;
};

export const requests: MapItem[] = [
  { id: 1, title: "Food Assistance", lat: 3.1405, lng: 101.6877 },
  { id: 2, title: "Medical Supplies", lat: 3.1302, lng: 101.6953 },
];

export const offers: MapItem[] = [
  { id: 3, title: "Free Meals", lat: 3.1501, lng: 101.6823 },
  { id: 4, title: "Clothes Donation", lat: 3.1358, lng: 101.6754 },
];
