import {AfterViewInit, Component, ViewChild,inject, OnInit, signal} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';

import { User } from "../../../models/user";
import { UserService } from '../../../services/user.service';

import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-user-list',
  imports: [MatTableModule, MatPaginatorModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit, AfterViewInit {

    private userService = inject(UserService);
    private authService = inject(AuthService);
    private router = inject(Router);

    columnsToDisplay = ['id', 'firstName', 'lastName', 'email', 'username', 'book'];
    dataSource = new MatTableDataSource<User>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;

    errorMessage = signal<string | null>(null);

    isAdmin: boolean = this.authService.isAdmin();

    ngOnInit(): void {
        // Add delete column id admin => add delete button
        this.columnsToDisplay = this.isAdmin
            ? [...this.columnsToDisplay, 'delete']
            : [...this.columnsToDisplay];

        this.userService.getAll().subscribe({
          next: (data) => {
            console.log("User retrieved :", data);
            this.dataSource.data = data.content;
        },
        error: (error) => {
            console.error('Error when gathering users', error);
        }
      });
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
    }

    onUserClick(userId: number): void {
        if (this.authService.isAdmin()) {
            this.router.navigate(['/user', userId, 'edit']);
        }
    }

    onButtonDeleteClick(userId: number): void {

        this.errorMessage.set(null);

        if (this.authService.isAdmin()) {

            this.userService.delete(userId).subscribe({
                next: () => {
                    // Remove from the table
                    this.dataSource.data = this.dataSource.data.filter(
                        user => user.id !== userId
                    );
                },
                error: (error: HttpErrorResponse) => {
                    if (error.status === 403) {
                        this.errorMessage.set("Administrator privileges are required to delete this user.");
                    } else if (error.status === 404) {
                        console.log("error 404");
                        this.errorMessage.set("The requested user could not be found.");
                    } else if (error.status === 0) {
                        this.errorMessage.set("The server is currently unavailable.");
                    } else {
                        this.errorMessage.set("Something went wrong when trying to delete this user.");
                    }
                }
            })
        } else {
            this.errorMessage.set("Administrator privileges are required to delete a user.");
            return
        }
    }

    onButtonCreateClick(): void {
        if (this.authService.isAdmin()) {
            this.router.navigate(['/user/new']);
        } else {
            this.errorMessage.set("Administrator privileges are required to create a user.");
            return
        }
    }

    onButtonBookClick(userId: number): void {
        this.router.navigate(['/bike-parking-lot/list'], {
            queryParams: { userId: userId }
            });
    }
}
