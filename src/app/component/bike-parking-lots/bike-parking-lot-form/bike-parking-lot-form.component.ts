import { Component, inject, OnInit } from "@angular/core";
import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';
import { BikeParkingLotCreationDto } from "../../../models/creation-dto/bike-parking-lot-create.dto";
import { Parking } from "../../../models/parking";
import { Reservation } from "../../../models/reservation";

import { ActivatedRoute, Router } from "@angular/router";

@Component({
    selector: 'app-bike-parking-lot-form',
    standalone: true,
    imports: [ReactiveFormsModule],
    templateUrl: './bike-parking-lot-form.component.html'
})
export class BikeParkingLotFormComponent implements OnInit {
    private fb = inject(FormBuilder);
    private bikeParkingLotService = inject(BikeParkingLotService);
    private route = inject(ActivatedRoute);
    private router = inject(Router)

    //Id of the Bike parking lot to modify
    //If null we are in creation mode
    bikeParkingLotId: number | null = null;

    //Form
    bikeParkingLotForm = this.fb.nonNullable.group({
        name: ['', Validators.required],
        
        capacity: [1,[ Validators.required, Validators.min(1)]],

        description: ['', Validators.required],

        coordinate: this.fb.nonNullable.group({
            id: this.fb.control<number | null>(null),
            parkingId: this.fb.control<number | null>(null),
            latitude: ['0', [
                Validators.required,
                Validators.min(-90),
                Validators.max(90)
            ]],
            longitude: ['0', [
                Validators.required,
                Validators.min(-180),
                Validators.max(180)
            ]]
        }),

        reservations: this.fb.nonNullable.control<Reservation[]>([])
        //handle coordinate and reservations
    })

    ngOnInit(): void {
        // look for id in the url
        const id = this.route.snapshot.paramMap.get('id');

        if (id !== null) {
            this.bikeParkingLotId = Number(id);

            //getter the information of the bike parking lot about to be modify
            this.bikeParkingLotService.getById(this.bikeParkingLotId).subscribe(
                bikeParkingLot => {
                    //fil the form
                    this.bikeParkingLotForm.patchValue({
                        name: bikeParkingLot.name,
                        capacity: bikeParkingLot.capacity,
                        description: bikeParkingLot.description,
                        coordinate: {
                            id: bikeParkingLot.coordinate.id,
                            parkingId: bikeParkingLot.coordinate.parkingId,
                            latitude: bikeParkingLot.coordinate.latitude,
                            longitude: bikeParkingLot.coordinate.longitude
                        },
                        reservations: bikeParkingLot.reservations
                    });
                }
            );
        }
    }

    // Fonction called when form validated
    submit(): void {
        if (this.bikeParkingLotForm.invalid) {
            this.bikeParkingLotForm.markAllAsTouched();
            return;
        }

        // Retrives the value from the form
        const values = this.bikeParkingLotForm.getRawValue();

        if (this.bikeParkingLotId === null) {
            // Creation
            const dto: Parking = {
                id: null,
                ...values
            };

            this.bikeParkingLotService.create(dto).subscribe(() => {
                this.router.navigate(['/bikeparkinglot']);
            });
        } else {
            // Update
            const dto: Parking = {
                id: this.bikeParkingLotId,
                ...values
            };

            this.bikeParkingLotService.update(this.bikeParkingLotId, dto).subscribe(() => {
                this.router.navigate(['/bikeparkinglot'])
            })
        }
    }
}