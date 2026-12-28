import { Reservation } from "./reservation";

export interface User {
    id: number | null;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string | undefined;
    reservations: Reservation[];
    role: "ROLE_USER" | "ROLE_ADMIN";
}
