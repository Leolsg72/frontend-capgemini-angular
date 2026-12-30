import {AfterViewInit, Component, ViewChild,inject, OnInit, signal} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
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

@Component({
    selector: 'reservations-list',
    standalone: true,
    styleUrl: './reservation-list.component.css',
    templateUrl: './reservation-list.component.html',
    imports: [MatTableModule, MatPaginatorModule, DatePipe]
})
export class ReservationListComponent implements OnInit, AfterViewInit {
    private reservationService = inject(ReservationService);
    private authService = inject(AuthService);
    private userService = inject(UserService);
    private bikeParkingLotService = inject(BikeParkingLotService);
    private apiErrorService = inject(ApiErrorService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    // Api error message 
    apiError = signal<ApiError | null>(null);

    displayedColumns: string[] = [
        'id',
        'userEmail',
        'parkingName',
        'quantity',
        'startDate',
        'endDate'
    ]

    dataSource = new MatTableDataSource<Reservation>([]);
    
    @ViewChild(MatPaginator) paginator!: MatPaginator;

    scope: string = '';
    userId: number = 0;
    parkingId: number = 0;

    errorMessage = signal<string | null>(null);

    isAdmin: boolean = this.authService.isAdmin();
    
    ngOnInit(): void {

        // Add delete column id, admin => add delete button
        this.displayedColumns = this.isAdmin
            ? [...this.displayedColumns, 'delete']
            : [...this.displayedColumns];

        this.scope = this.route.snapshot.data['scope'];

        switch(this.scope) {
            case 'all':
                if(this.authService.isAdmin()){
                    this.loadAllReservations();
                } else {
                    this.loadMyReservations();
                }
                
                break;
            
            case 'mine':
                this.loadMyReservations();
                break;

            case 'user':
                // Looks for id in the url
                const id = this.route.snapshot.paramMap.get('userId');

                if (id !== null) {
                    this.userId = Number(id);
                    this.loadUserReservations(this.userId);
                    
                } else {
                    console.error('Missing user id in the url to retrieve reservations.')
                }
                break;
                
            
            case 'parking':
                // Looks for id in the url
                const parkingId = this.route.snapshot.paramMap.get('parkingId');

                if (parkingId !== null) {
                    this.parkingId = Number(parkingId);
                    this.loadParkingReservations(this.parkingId);
                    
                } else {
                    console.error('Missing parking id in the url to retrieve reservations.')
                }
                break;
        }
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
    }

    onParkingClick(idReservation: number): void {
        if (this.authService.isAdmin()) {
            this.router.navigate(['/reservation', idReservation, 'edit']);
        }
    }
    

    onButtonDeleteClick(idReservation: number): void {

        this.errorMessage.set(null);

        if (this.authService.isAdmin()) {
            this.reservationService.delete(idReservation).subscribe({
                next: () => {
                    // REmove from the table
                    this.dataSource.data = this.dataSource.data.filter(
                        reservation => reservation.id !== idReservation
                    );
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            })
        } else {
            this.errorMessage.set("Administrator privileges are required to delete a reservation.");
            return
        }
    }

    onButtonCreateVlick(): void {
        this.router.navigate(['/reservation/new']);
    }

    // Retrieve All the reservation for an admin user
    private loadAllReservations(): void {
        if (this.authService.isAdmin()) {
            this.reservationService.getAll().subscribe({
                next: (page) => {
                    this.dataSource.data = page.content;
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            })
        } else {
            console.error('You need Admin permisons to load all reservations');
        }

    }

    // Retrieve connected user reservations
    private loadMyReservations(): void {
        this.authService.getMe().subscribe({
            next: (meUser) => {
                this.dataSource.data = meUser.reservations;
            },
            error: (httpError: HttpErrorResponse) => {
                this.apiErrorService.handleError(httpError);
            }
        })

    }

    // Retrieve a specific user reservations
    private loadUserReservations(userId: number): void {
        if (this.authService.isAdmin()) {
            this.userService.getById(userId).subscribe({
                next: (user) => {
                    this.dataSource.data = user.reservations;
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            })
        } else {
            console.error('You need Admin permisons to load a specific user reservations');
        }

    }

    // Retrieve a specific parking lot reservations
    private loadParkingReservations(parkingId: number): void {
        if (this.authService.isAdmin()) {
            this.bikeParkingLotService.getById(parkingId).subscribe({
                next: (bikeParkingLot) => {
                    this.dataSource.data = bikeParkingLot.reservations;
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            })
        } else {
            console.error('You need Admin permisons to load a specific bike parking lot reservations');
        }

    }
    
    closeApiError(): void {
        this.apiError.set(null);
    }
}