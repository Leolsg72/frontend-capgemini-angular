import {AfterViewInit, Component, ViewChild,inject, OnInit} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';

import { RouterLink } from '@angular/router';
import { User } from "../../../models/user";
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [MatTableModule, MatPaginatorModule, RouterLink],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit, AfterViewInit {

    private userService = inject(UserService);

    columnsToDisplay = ['id', 'firstName', 'lastName', 'email', 'username'];
    dataSource = new MatTableDataSource<User>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;

    ngOnInit(): void {
        this.userService.getAll().subscribe({
          next: (data) => {
            console.log("Utilisateurs récupérés :", data);
            this.dataSource.data = data.content;
        }
      });
    }

  ngAfterViewInit() {
      this.dataSource.paginator = this.paginator;
  }
}
