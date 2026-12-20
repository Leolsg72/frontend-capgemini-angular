import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Reservation } from "../models/reservation";
import { Page } from "../models/page";

@Injectable({
    providedIn: 'root'
})
export class ReservationService {
    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/reservations';

    // Create reservation
    create(dto: Reservation): Observable<Reservation> {
        return this.http.post<Reservation>(this.apiUrl, dto)
    }

    // Update a reservation
    update(id: number, dto: Reservation): Observable<Reservation> {
        return this.http.put<Reservation>(`${this.apiUrl}/${id}`, dto);
    }

    // Delete a reservation
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    //get a Rervation using his/her id
    getById(id: number): Observable<Reservation> {
        return this.http.get<Reservation>(`${this.apiUrl}/${id}`);
    }

    getAll():Observable<Page<Reservation>> {
        return this.http.get<Page<Reservation>>(this.apiUrl);
    }

}