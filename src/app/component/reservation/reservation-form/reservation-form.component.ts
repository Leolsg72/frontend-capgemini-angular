import { Component, inject, OnInit, signal } from "@angular/core";
import { MatInputModule } from '@angular/material/input';
import {
    FormBuilder,
    ReactiveFormsModule,
    Validators,
    AbstractControl,
    ValidationErrors,
    ValidatorFn
} from '@angular/forms';

import { Reservation } from "../../../models/reservation";
import { User } from "../../../models/user";
import { Parking } from "../../../models/parking";
import { ApiError } from "../../../models/api-error";


import { ActivatedRoute, Router } from "@angular/router";
import { ReservationService } from "../../../services/reservation.service";
import { UserService } from "../../../services/user.service";
import { BikeParkingLotService } from "../../../services/bike-parking-lot.service";
import { AuthService } from "../../../services/auth.service";
import { ApiErrorService } from "../../../services/api-error.service";
import { HttpErrorResponse } from '@angular/common/http';

// Validation for date filed
export const dateOrderValidator: ValidatorFn = (
    control: AbstractControl
): ValidationErrors | null => {

    const startDate = control.get('startDate')?.value as string | null;
    const endDate = control.get('endDate')?.value as string | null;

    // Wait for the two date to be filed
    if (!startDate || !endDate) {
        return null;
    }

    // beg date needs to be before end date
    return startDate < endDate
        ? null
        : { dateOrder: true };
};

@Component({
    selector: 'app-reservation-form',
    styleUrl: './reservation-form.component.css',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatInputModule,
    ],
    templateUrl: './reservation-form.component.html'
})
export class ReservationFormComponent implements OnInit {
    private fb = inject(FormBuilder);
    private reservationService = inject(ReservationService);
    private userService = inject(UserService);
    private authService = inject(AuthService);
    private bikeParkingLotService = inject(BikeParkingLotService);
    private apiErrorService = inject(ApiErrorService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    //Id of the reservation to modify
    // If null we create a new reservation
    reservationId: number | null = null;
    parkingId: number | null = null;
    userId: number | null = null;

    reservation: Reservation | null = null;

    reservationUserName = signal<string | null>(null);
    reservationUserEmail = signal<string | null>(null);

    reservationUser: User | null = null;

    //List of objects for selector
    users = signal<User[]>([]);
    parkings = signal<Parking[]>([]);

    connectedUserRole: string | null = localStorage.getItem('role');
    isAdmin: boolean = this.connectedUserRole === 'ROLE_ADMIN';

    // Api error message 
    //apiError = signal<ApiError | null>(null);

    //Form
    reservationForm = this.fb.nonNullable.group({
        userId: this.fb.control<number | null>(
            null,
            Validators.required
        ),
        parkingId: this.fb.control<number | null>(
            null,
            Validators.required
        ),
        quantity: [0, [
                Validators.required,
                Validators.min(0),
            ]],
        startDate: this.fb.control<string | null>(
            null,
            Validators.required),
        endDate: this.fb.control<string | null>(
            null,
            Validators.required),

    },{
        validators: dateOrderValidator
    })

    ngOnInit(): void {

        // Gether information about the user role from the local storage
        this.isAdmin = this.authService.isAdmin();

        // Looks for id in the url
        const id = this.route.snapshot.paramMap.get('id');
        const parkingId = this.route.snapshot.queryParamMap.get('parkingId');
        const userId = this.route.snapshot.queryParamMap.get('userId');

        this.parkingId = parkingId !== null ? Number(parkingId) : null;
        this.userId = userId !== null ? Number(userId) : null;


        if (id === null) {

            this.loadCreationData();
        }else {

            this.reservationId = Number(id);

            this.loadReservationData(this.reservationId);
        }
    }

    //Fonction called when form validated
    submit(): void {
        if (this.reservationForm.invalid) {
            this.reservationForm.markAllAsTouched();
            return;
        }

        // Retrives the value from the form
        const values = this.reservationForm.getRawValue();


        if (this.reservationId === null) {
            // Creation

            // Retrieve selected user and parking
            const selectedUser = this.users().find(
                user => user.id === values.userId
            );

            const selectedParking = this.parkings().find(
                parking => parking.id === values.parkingId
            );

            if (!selectedUser || !selectedParking) {
                console.error('User or parking not found');
                return;
            }

            const dto: Reservation = {
                id: null,
                userId: selectedUser.id,
                parkingId: selectedParking.id,
                username: selectedUser.username,
                userEmail: selectedUser.email,
                parkingName: selectedParking.name,
                quantity: values.quantity,
                startDate: values.startDate!,
                endDate: values.endDate!
            };

            


            this.reservationService.create(dto).subscribe({
                next: () => {
                    if (this.isAdmin) {
                        this.router.navigate(['/reservation/list'])
                    }
                    else {
                        this.router.navigate(['/my-reservations'])
                    }
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }

            }
        )
        } else {
            // Update

            const reservation = this.reservation;

            if (!reservation) {
                throw new Error('Réservation introuvable');
            }

            const dto: Reservation = {
                id: reservation.id,
                userId: reservation.userId,
                parkingId: reservation.parkingId,
                username: reservation.username,
                userEmail: reservation.userEmail,
                parkingName: reservation.parkingName,
                quantity: values.quantity,
                startDate: values.startDate!,
                endDate: values.endDate!
            };


            this.reservationService.update(this.reservationId, dto).subscribe({
                next: () => {
                    if (this.isAdmin) {
                        this.router.navigate(['/reservation/list'])
                    }
                    else {
                        this.router.navigate(['/my-reservations'])
                    }
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });
        }
    }

    private loadCreationData(): void {

        //Preselect parking if parking id provided
        if (this.parkingId !== null) {
            this.reservationForm.patchValue({
                parkingId: this.parkingId
            });
            this.reservationForm.get('parkingId')?.disable();
        }

        // Retrieve users depending on role
        if (this.isAdmin) {

            this.userService.getAll().subscribe({
                next: page => {
                    this.users.set(page.content);
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

            if (this.userId !== null){
                this.reservationForm.patchValue({userId: this.userId})
            }


        } else {

            this.authService.getMe().subscribe({
                next: user => {
                    this.users.set([user]);

                    this.reservationForm.patchValue({
                        userId: user.id,
                        // si le parametre existe mettre a jour le form pour le parking
                    });
                    this.reservationForm.get('userId')?.disable();
                    
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

        }

        // Retrieve all parkings
        this.bikeParkingLotService.getAll().subscribe({
            next: page => {
                this.parkings.set(page.content);
            },
            error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
        });


    }

    private loadReservationData(id: number): void {

        if (this.isAdmin) {

            this.reservationService.getById(id).subscribe({
                next: reservation => {

                    this.reservation = reservation;

                    if (reservation.userId !== null) {

                        this.userService.getById(reservation.userId).subscribe({
                            next: user => {
                                this.reservationUserName.set(user.username);
                                this.reservationUserEmail.set(user.email);
                            },
                            error: (httpError: HttpErrorResponse) => {
                                this.apiErrorService.handleError(httpError);
                            }
                        });

                    }

                    this.patchReservationForm(reservation);
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

        } else {

            this.authService.getMe().subscribe({
                next: userMe => {

                    this.reservation = userMe.reservations.find(
                        reservation => reservation.id === id
                    ) ?? null;

                    if (!this.reservation) {
                        console.error('Reservation not found');
                        return;
                    }

                    this.reservationUserName.set(userMe.username);
                    this.reservationUserEmail.set(userMe.email);

                    this.patchReservationForm(this.reservation);
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            });

        }
    }

    private patchReservationForm(reservation: Reservation): void {

        this.reservationForm.patchValue({
            userId: reservation.userId,
            parkingId: reservation.parkingId,
            quantity: reservation.quantity,
            startDate: reservation.startDate.slice(0, 16),
            endDate: reservation.endDate.slice(0, 16)
        });

    }
}
