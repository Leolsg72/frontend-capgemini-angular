import { Reservation } from "./reservation";

export interface User {
    id: number;
    firstName: String;
    lastName: String;
    email: String;
    username: String;
    password: String;
    reservations: Reservation[];
}