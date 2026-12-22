import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { Parking } from "../models/parking";
import { Page } from "../models/page";

@Injectable({
    providedIn: 'root'
})
export class BikeParkingLotService {
    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/bike-parking-lots';

    //Create a Bike Parking Lot
    create(dto: Parking): Observable<Parking> {
        return this.http.post<Parking>(this.apiUrl, dto);
    }

    //Update a Bike parking Lot
    update(id: number, dto: Parking): Observable<Parking> {
        return this.http.put<Parking>(`${this.apiUrl}/${id}`, dto);
    }

    //get a Bike Parking lot using is id
    getById(id: number): Observable<Parking> {
        return this.http.get<Parking>(`${this.apiUrl}/${id}`);
    }

    getAll():Observable<Page<Parking>> {
        return this.http.get <Page<Parking>> (this.apiUrl)
    }

    // Delete a parking lot
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}