import { Coordinate } from "../coordinate";
import { Reservation } from "../reservation";

export interface BikeParkingLotCreationDto {
    name: string;
    capacity: number;
    description: string;
    coordinate: Coordinate;
    reservations: Reservation[];
}