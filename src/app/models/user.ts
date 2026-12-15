import { Reservation } from "./reservation";

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    reservations: Reservation[];
    role: "ROLE_USER" | "ROLE_ADMIN";
}
