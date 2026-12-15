import { Component, inject, OnInit } from '@angular/core';
import {MatTableModule} from '@angular/material/table';

import { User } from "../models/user";
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [MatTableModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit {
    private userService = inject(UserService);
    public myDataArray: User[] = [];
    public columnsToDisplay: string[] = [];
    public actions: string[] = [];

    constructor(){
      //this.myDataArray = [
      //        {id: 1, firstName:"firstname1", lastName: "lastname1", email:"mail1@test.com", username:"username1", password:"password1", reservations:[]}
      //];
        this.columnsToDisplay = ['id', 'firstName', 'lastName', 'email', 'username', 'actions'];
        this.actions = ['Modifier', 'Supprimer'];

    }
    //just to test :
    ngOnInit(): void {
        this.userService.getAll().subscribe((data) => {
            console.log("Utilisateurs récupérés :", data);
            this.myDataArray = data;
        });
    }
}
