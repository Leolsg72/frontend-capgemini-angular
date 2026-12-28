import { Reservation } from "./reservation";
import { Role } from "./role";

export interface User {
    id: number | null;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    role: Role;
    reservations: Reservation[];
}
