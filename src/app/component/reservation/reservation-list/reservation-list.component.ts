import {
    AfterViewInit,
    Component,
    ViewChild,
    inject,
    OnInit,
    signal
} from '@angular/core';

import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { ActivatedRoute, Router } from '@angular/router';

import { ReservationService } from '../../../services/reservation.service';
import { Reservation } from '../../../models/reservation';
import { AuthService } from '../../../services/auth.service';
import { UserService } from '../../../services/user.service';
import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';
import { ApiErrorService } from '../../../services/api-error.service';
import { ApiError } from '../../../models/api-error';

type ReservationStatus = 'Closed' | 'OnGoing' | 'Programmed';

@Component({
    selector: 'reservations-list',
    standalone: true,
    styleUrl: './reservation-list.component.css',
    templateUrl: './reservation-list.component.html',
    imports: [
        MatTableModule,
        MatPaginatorModule,
        DatePipe
    ]
})
export class ReservationListComponent implements OnInit, AfterViewInit {

    private reservationService = inject(ReservationService);
    private authService = inject(AuthService);
    private userService = inject(UserService);
    private bikeParkingLotService = inject(BikeParkingLotService);
    private apiErrorService = inject(ApiErrorService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    apiError = signal<ApiError | null>(null);
    errorMessage = signal<string | null>(null);

    displayedColumns: string[] = [
        'id',
        'userEmail',
        'parkingName',
        'quantity',
        'startDate',
        'endDate',
        'status',
        'delete'
    ];

    dataSource = new MatTableDataSource<Reservation>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;

    scope: string = '';
    userId: number = 0;
    parkingId: number = 0;

    isAdmin: boolean = this.authService.isAdmin();

    // All statuses are selected by default
    selectedStatuses = signal<ReservationStatus[]>([
        'Programmed',
        'OnGoing',
        'Closed'
    ]);

    // Text entered in the search field
    searchText = signal<string>('');

    ngOnInit(): void {

        // Configure the combined status and text filter
        this.dataSource.filterPredicate = (
            reservation: Reservation,
            filter: string
        ): boolean => {

            const filterData = JSON.parse(filter) as {
                statuses: ReservationStatus[];
                search: string;
            };

            const statusMatches =
                filterData.statuses.includes(
                    this.getReservationStatus(reservation)
                );

            const search = filterData.search.toLowerCase().trim();

            const email = (reservation.userEmail ?? '').toLowerCase();
            const parkingName = (reservation.parkingName ?? '').toLowerCase();

            const textMatches =
                search.length === 0 ||
                email.includes(search) ||
                parkingName.includes(search);

            return statusMatches && textMatches;
        };

        this.applyFilters();

        this.scope = this.route.snapshot.data['scope'];

        switch (this.scope) {

            case 'all':
                this.loadAllReservations();
                break;

            case 'mine':
                this.loadMyReservations();
                break;

            case 'user': {
                const id = this.route.snapshot.paramMap.get('userId');

                if (id !== null) {
                    this.userId = Number(id);
                    this.loadUserReservations(this.userId);
                } else {
                    console.error(
                        'Missing user id in the url to retrieve reservations.'
                    );
                }
                break;
            }

            case 'parking': {
                const parkingId = this.route.snapshot.paramMap.get('parkingId');

                if (parkingId !== null) {
                    this.parkingId = Number(parkingId);
                    this.loadParkingReservations(this.parkingId);
                } else {
                    console.error(
                        'Missing parking id in the url to retrieve reservations.'
                    );
                }
                break;
            }
        }
    }

    ngAfterViewInit(): void {
        this.dataSource.paginator = this.paginator;
    }

    // Determine the reservation status from its dates
    getReservationStatus(reservation: Reservation): ReservationStatus {

        const now = Date.now();
        const start = new Date(reservation.startDate).getTime();
        const end = new Date(reservation.endDate).getTime();

        if (!Number.isFinite(start) || !Number.isFinite(end)) {
            return 'Closed';
        }

        if (now < start) {
            return 'Programmed';
        }

        if (now >= end) {
            return 'Closed';
        }

        return 'OnGoing';
    }

    // Check whether a reservation can be deleted
    isReservationNotDeletable(reservation: Reservation): boolean {
        const status = this.getReservationStatus(reservation);

        return status === 'OnGoing' || status === 'Closed';
    }

    // Update selected statuses
    toggleStatus(status: ReservationStatus, checked: boolean): void {

        this.selectedStatuses.update(current => {

            if (checked) {
                return current.includes(status)
                    ? current
                    : [...current, status];
            }

            return current.filter(s => s !== status);
        });

        this.applyFilters();
    }

    // Update the text search
    onSearchChange(value: string): void {
        this.searchText.set(value);
        this.applyFilters();
    }

    // Apply status and text filters together
    private applyFilters(): void {

        const filterData = {
            statuses: this.selectedStatuses(),
            search: this.searchText()
        };

        this.dataSource.filter = JSON.stringify(filterData);

        // Return to the first page after filtering
        if (this.paginator) {
            this.paginator.firstPage();
        }
    }

    onParkingClick(idReservation: number): void {
        this.router.navigate(['/reservation', idReservation, 'edit']);
    }

    // Delete a reservation only if it is programmed
    onButtonDeleteClick(idReservation: number): void {

        const reservation = this.dataSource.data.find(
            r => r.id === idReservation
        );

        if (!reservation || this.isReservationNotDeletable(reservation)) {
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to permanently delete this reservation? This action cannot be undone.'
        );

        if (!confirmed) {
            return;
        }

        this.errorMessage.set(null);

        this.reservationService.delete(idReservation).subscribe({
            next: () => {
                this.dataSource.data = this.dataSource.data.filter(
                    r => r.id !== idReservation
                );
            },
            error: (httpError: HttpErrorResponse) => {
                this.apiErrorService.handleError(httpError);
            }
        });
    }

    onButtonCreateVlick(): void {
        this.router.navigate(['/reservation/new']);
    }

    // Retrieve all reservations for an admin user
    private loadAllReservations(): void {

        if (this.authService.isAdmin()) {

            this.reservationService.getAll().subscribe({
                next: (page) => {
                    this.dataSource.data = page.content;
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

        } else {
            console.error(
                'You need Admin permissions to load all reservations'
            );
        }
    }

    // Retrieve connected user's reservations
    private loadMyReservations(): void {

        this.authService.getMe().subscribe({
            next: (meUser) => {
                this.dataSource.data = meUser.reservations;
            },
            error: (httpError: HttpErrorResponse) => {
                this.apiErrorService.handleError(httpError);
            }
        });
    }

    // Retrieve a specific user's reservations
    private loadUserReservations(userId: number): void {

        if (this.authService.isAdmin()) {

            this.userService.getById(userId).subscribe({
                next: (user) => {
                    this.dataSource.data = user.reservations;
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

        } else {
            console.error(
                'You need Admin permissions to load a specific users reservations'
            );
        }
    }

    // Retrieve reservations for a specific parking lot
    private loadParkingReservations(parkingId: number): void {

        if (this.authService.isAdmin()) {

            this.bikeParkingLotService.getById(parkingId).subscribe({
                next: (bikeParkingLot) => {
                    this.dataSource.data = bikeParkingLot.reservations;
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

        } else {
            console.error(
                'You need Admin permissions to load a specific bike parking lot reservations'
            );
        }
    }

    closeApiError(): void {
        this.apiError.set(null);
    }
}