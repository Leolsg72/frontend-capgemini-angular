import { Coordinate } from "./coordinate";
import { Reservation } from "./reservation";

export interface Parking {
    id: number | null;
    name: string;
    capacity: number;
    description: string;
    coordinate: Coordinate;
    reservations: Reservation[];
}