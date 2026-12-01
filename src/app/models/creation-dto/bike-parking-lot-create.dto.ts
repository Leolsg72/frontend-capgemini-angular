import { Coordinate } from "../coordinate";
import { Reservation } from "../reservation";

export interface BikeParkingLotCreationDto {
    name: String;
    capacity: number;
    description: String;
    coordinate: Coordinate;
    reservations: Reservation[];
}