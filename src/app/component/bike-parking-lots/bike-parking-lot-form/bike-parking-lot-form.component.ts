import { Component, inject, OnInit } from '@angular/core';
import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';
import { ApiErrorService } from '../../../services/api-error.service';

import { Parking } from '../../../models/parking';
import { Reservation } from '../../../models/reservation';

import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-bike-parking-lot-form',
    standalone: true,
    imports: [ReactiveFormsModule],
    styleUrl: './bike-parking-lot-form.component.css',
    templateUrl: './bike-parking-lot-form.component.html'
})
export class BikeParkingLotFormComponent implements OnInit {

    private fb = inject(FormBuilder);
    private bikeParkingLotService = inject(BikeParkingLotService);
    private apiErrorService = inject(ApiErrorService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    // ID of the bike parking lot to modify.
    // If null, the form is in creation mode.
    bikeParkingLotId: number | null = null;

    isSaving = false;

    // Form
    bikeParkingLotForm = this.fb.nonNullable.group({

        name: [
            '',
            [
                Validators.required,
                Validators.minLength(1),
                Validators.maxLength(100),
                Validators.pattern(/.*\S.*/)
            ]
        ],

        capacity: [
            0,
            [
                Validators.required,
                Validators.min(0),
                Validators.pattern(/^\d+$/)
            ]
        ],

        description: [
            '',
            [
                Validators.maxLength(200)
            ]
        ],

        coordinate: this.fb.nonNullable.group({

            id: this.fb.control<number | null>(null),

            parkingId: this.fb.control<number | null>(null),

            latitude: [
                '0',
                [
                    Validators.required,
                    Validators.pattern(/^-?(?:\d+(?:\.\d+)?|\.\d+)$/),
                    Validators.min(-90),
                    Validators.max(90)
                ]
            ],

            longitude: [
                '0',
                [
                    Validators.required,
                    Validators.pattern(/^-?(?:\d+(?:\.\d+)?|\.\d+)$/),
                    Validators.min(-180),
                    Validators.max(180)
                ]
            ]

        }),

        reservations: this.fb.nonNullable.control<Reservation[]>([])

    });

    ngOnInit(): void {

        // Look for the parking ID in the URL
        const id = this.route.snapshot.paramMap.get('id');

        if (id !== null) {

            this.bikeParkingLotId = Number(id);

            // Retrieve the bike parking lot to modify
            this.bikeParkingLotService.getById(this.bikeParkingLotId).subscribe({

                next: (bikeParkingLot) => {

                    // Fill the form with existing data
                    this.bikeParkingLotForm.patchValue({

                        name: bikeParkingLot.name,
                        capacity: bikeParkingLot.capacity,
                        description: bikeParkingLot.description,

                        coordinate: {
                            id: bikeParkingLot.coordinate.id,
                            parkingId: bikeParkingLot.coordinate.parkingId,
                            latitude: String(bikeParkingLot.coordinate.latitude),
                            longitude: String(bikeParkingLot.coordinate.longitude)
                        },

                        reservations: bikeParkingLot.reservations

                    });

                },

                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }

            });
        }
    }

    // Called when the form is submitted
    submit(): void {

        if (this.isSaving) {
            return;
        }

        if (this.bikeParkingLotForm.invalid) {
            this.bikeParkingLotForm.markAllAsTouched();
            return;
        }

        const values = this.bikeParkingLotForm.getRawValue();

        // Convert coordinate values to numbers before sending them
        const dto: Parking = {
            id: this.bikeParkingLotId,
            ...values,
            coordinate: {
                ...values.coordinate,
                latitude: values.coordinate.latitude,
                longitude: values.coordinate.longitude
            }
        };

        this.isSaving = true;

        if (this.bikeParkingLotId === null) {

            // Creation
            this.bikeParkingLotService.create(dto).subscribe({

                next: () => {
                    this.router.navigate(['/bike-parking-lot/list']);
                },

                error: (httpError: HttpErrorResponse) => {
                    this.isSaving = false;
                    this.apiErrorService.handleError(httpError);
                }

            });

        } else {

            // Update
            this.bikeParkingLotService.update(
                this.bikeParkingLotId,
                dto
            ).subscribe({

                next: () => {
                    this.router.navigate(['/bike-parking-lot/list']);
                },

                error: (httpError: HttpErrorResponse) => {
                    this.isSaving = false;
                    this.apiErrorService.handleError(httpError);
                }

            });
        }
    }
}