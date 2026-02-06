export type MapItem = {
  id: number;
  title: string;
  lat: number;
  lng: number;
};

export const requests: MapItem[] = [
  {
    id: 1,
    title: "Food Assistance – Petaling Jaya",
    lat: 3.1073,
    lng: 101.6067,
  },
  {
    id: 2,
    title: "Medical Help – Cheras",
    lat: 3.0800,
    lng: 101.7350,
  },
];

export const offers: MapItem[] = [
  {
    id: 3,
    title: "Free Meals – Bangsar",
    lat: 3.1303,
    lng: 101.6640,
  },
  {
    id: 4,
    title: "Clothes Donation – Setapak",
    lat: 3.2100,
    lng: 101.7200,
  },
];
