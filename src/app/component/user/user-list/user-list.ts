import {
    AfterViewInit,
    Component,
    ViewChild,
    inject,
    OnInit,
    signal
} from '@angular/core';

import {
    MatPaginator,
    MatPaginatorModule
} from '@angular/material/paginator';

import {
    MatTableDataSource,
    MatTableModule
} from '@angular/material/table';

import { User } from "../../../models/user";
import { UserService } from '../../../services/user.service';
import { ApiErrorService } from '../../../services/api-error.service';

import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-user-list',
    standalone: true,
    imports: [
        MatTableModule,
        MatPaginatorModule
    ],
    templateUrl: './user-list.html',
    styleUrl: './user-list.css',
})
export class UserList implements OnInit, AfterViewInit {

    private userService = inject(UserService);
    private authService = inject(AuthService);
    private apiErrorService = inject(ApiErrorService);
    private router = inject(Router);

    columnsToDisplay = [
        'id',
        'firstName',
        'lastName',
        'email',
        'username',
        'book'
    ];

    dataSource = new MatTableDataSource<User>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;

    errorMessage = signal<string | null>(null);

    isAdmin: boolean = this.authService.isAdmin();

    // ID of the currently connected user
    currentUserId: number | null =
        this.authService.currentUser()?.id ?? null;

    ngOnInit(): void {

        // Add delete column only for administrators
        this.columnsToDisplay = this.isAdmin
            ? [...this.columnsToDisplay, 'delete']
            : [...this.columnsToDisplay];

        this.userService.getAll().subscribe({
            next: (data) => {
                console.log("User retrieved :", data);
                this.dataSource.data = data.content;
            },
            error: (httpError: HttpErrorResponse) => {
                this.apiErrorService.handleError(httpError);
            }
        });
    }

    ngAfterViewInit(): void {
        this.dataSource.paginator = this.paginator;
    }

    onUserClick(userId: number): void {

        if (this.authService.isAdmin()) {
            this.router.navigate(['/user', userId, 'edit']);
        }
    }

    onButtonDeleteClick(userId: number): void {

        // Prevent an administrator from deleting their own account
        if (userId === this.currentUserId) {
            this.errorMessage.set(
                'You cannot delete your own account.'
            );
            return;
        }

        // Check administrator privileges
        if (!this.authService.isAdmin()) {
            this.errorMessage.set(
                'Administrator privileges are required to delete a user.'
            );
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to permanently delete this user? This action cannot be undone.'
        );

        if (!confirmed) {
            return;
        }

        this.errorMessage.set(null);

        this.userService.delete(userId).subscribe({
            next: () => {

                // Remove the deleted user from the table
                this.dataSource.data = this.dataSource.data.filter(
                    user => user.id !== userId
                );

            },
            error: (httpError: HttpErrorResponse) => {
                this.apiErrorService.handleError(httpError);
            }
        });
    }

    onButtonCreateClick(): void {

        if (this.authService.isAdmin()) {
            this.router.navigate(['/user/new']);
        } else {
            this.errorMessage.set(
                "Administrator privileges are required to create a user."
            );
        }
    }

    onButtonBookClick(userId: number): void {

        this.router.navigate(['/reservation/new'], {
            queryParams: {
                userId: userId
            }
        });
    }
}