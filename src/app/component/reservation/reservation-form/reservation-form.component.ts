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


import { ActivatedRoute, Router } from "@angular/router";
import { ReservationService } from "../../../services/reservation.service";
import { UserService } from "../../../services/user.service";
import { BikeParkingLotService } from "../../../services/bike-parking-lot.service";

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
    private bikeParkingLotService = inject(BikeParkingLotService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    //Id of the reservation to modify
    // If null we create a new reservation
    reservationId: number | null = null;
    
    reservation: Reservation | null = null;

    reservationUserName = signal<string | null>(null);
    reservationUserEmail = signal<string | null>(null);

    reservationUser: User | null = null;

    //List of objects for selector
    users: User[] = [];
    parkings: Parking[] = [];

    connectedUserRole: string | null = localStorage.getItem('role');
    isAdmin: boolean = this.connectedUserRole === 'ROLE_ADMIN';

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
        this.connectedUserRole = localStorage.getItem('role');
        if (this.connectedUserRole === null) {
            throw new Error('User role not found');
        }
        this.isAdmin = this.connectedUserRole === 'ROLE_ADMIN';

        // Retrieve all parkings
        this.bikeParkingLotService.getAll().subscribe({
            next: page => {
                this.parkings = page.content;
            },
            error: error => console.error('Error when retrieving parkings', error)
        });

        // Retrieve all users if admin, Himself otherwise
        if (this.isAdmin){
            this.userService.getAll().subscribe({
                next: page => {
                    this.users = page.content;
                },
                error: error => console.error('Error when retrieving users', error)
            });
        } else {
            // Retrieve current user and role
            this.userService.getMe().subscribe({
                next: user => {
                    this.users = [user];
                },
                error: error => console.error('Error when retrieving users', error)
            });
        }
        

        // Looks for id in the url
        const id = this.route.snapshot.paramMap.get('id');

        if (id !== null) {
            this.reservationId = Number(id);
            

            if (this.isAdmin){

                // Get the reservation from the endpoint
                this.reservationService.getById(this.reservationId).subscribe({
                    next: (reservation) => {
                        this.reservation = reservation;

                        // Find the user name of the user related to this reservation (no username info in the reservation object)
                        if (reservation.userId !== null){
                            this.userService.getById(reservation.userId).subscribe({
                                next: (user) => {

                                    // Update signals
                                    this.reservationUserName.set(user.username);
                                    this.reservationUserEmail.set(user.email);     
                                },
                                error: (error) => {
                                    console.error(`No user with the id : ${reservation.userId}.`, error);
                                }
                            })  
                        }
                        
                        // File out the form with all the information of the reservation
                        this.reservationForm.patchValue({
                            userId: this.reservation.userId,
                            parkingId: this.reservation.parkingId,
                            quantity: this.reservation.quantity,
                            startDate: this.reservation.startDate.slice(0, 16),
                            endDate: this.reservation.endDate.slice(0, 16),
                        });
                    },
                    error: (error) => {
                        console.error('Erreur lors de la récupération de la réservation', error);
                    }
                });
            } else {
                this.userService.getMe().subscribe({
                    next: (userMe) => {
                        this.reservation = userMe.reservations.find(
                            reservation => reservation.id === this.reservationId
                        )?? null;

                        if (!this.reservation) {
                            console.error('Réservation introuvable');
                            return;
                        }

                        // Retrieve the reservation owner's username
                        this.reservationUserName.set(userMe.username);
                        this.reservationUserEmail.set(userMe.email);

                        this.reservationForm.patchValue({
                            userId: this.reservation.userId,
                            parkingId: this.reservation.parkingId,
                            quantity: this.reservation.quantity,
                            startDate: this.reservation.startDate.slice(0, 16),
                            endDate: this.reservation.endDate.slice(0, 16),
                        });
                        
                    },
                    error: (error) => {
                        console.error('Erreur lors de la récupération de vos reservations', error)
                    }
                
                });
            }
            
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
            const selectedUser = this.users.find(
                user => user.id === values.userId
            );

            const selectedParking = this.parkings.find(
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


            this.reservationService.create(dto).subscribe(() => {
                this.router.navigate(['/reservation/list'])
            })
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

            this.reservationService.update(this.reservationId, dto).subscribe(() => {
                this.router.navigate(['/reservation/list'])
            })
        }
    }
}
