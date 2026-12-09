import { Reservation } from "../reservation";

export interface UserCreationDto {
    first_name: string;
    last_name: string;
    email: string;
    username: string;
    password: string;
    reservations: Reservation[];
}
