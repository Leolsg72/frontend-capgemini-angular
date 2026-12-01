import { Coordinate } from "./coordinate";
import { Reservation } from "./reservation";

export interface Parking {
    id: number;
    name: String;
    capacity: number;
    description: String;
    coordinate: Coordinate;
    reservations: Reservation[];
}