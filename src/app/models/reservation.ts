export interface Reservation {
    id: number;
    userId: number;
    username: String;
    parkingId: number;
    parkingName: String;
    quantity: number;
    startDate: Date;
    endDate: Date;
}