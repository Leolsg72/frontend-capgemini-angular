import { Reservation } from "../reservation";

export interface UserCreationDto {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    reservations: Reservation[];
}
