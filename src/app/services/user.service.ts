import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { User } from "../models/user";
import { UserCreationDto } from "../models/creation-dto/user-create.dto";

import { Page } from "../models/page";

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/users';

    //Create a User
    create(dto: UserCreationDto): Observable<User> {
        return this.http.post<User>(this.apiUrl, dto);
    }

    //Update a User
    update(id: number, dto: User): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/${id}`, dto);
    }

    //get a User using his/her id
    getById(id: number): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/${id}`);
    }

    //get the connected user
    getMe(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/me`)
    }

    getAll():Observable<Page<User>> {
        return this.http.get<Page<User>>(this.apiUrl);
    }

    // Delete a user
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
