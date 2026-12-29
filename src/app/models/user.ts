import { Reservation } from "./reservation";
import { Role } from "./role";

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    role: Role;
    reservations: Reservation[];
    role: "ROLE_USER" | "ROLE_ADMIN";
}
