import { Reservation } from "./reservation";

export interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    username: string;
    password: string;
    reservations: Reservation[];
}
