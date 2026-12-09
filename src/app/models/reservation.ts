export interface Reservation {
    id: number;
    userId: number;
    username: string;
    parkingId: number;
    parkingName: string;
    quantity: number;
    startDate: Date;
    endDate: Date;
}
