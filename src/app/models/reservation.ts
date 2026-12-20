export interface Reservation {
    id: number | null;
    userId: number | null;
    username: string;
    userEmail: string;
    parkingId: number | null;
    parkingName: string;
    quantity: number;
    startDate: string;
    endDate: string;
}
