import { Routes } from '@angular/router';
import { BikeParkingLotFormComponent } from './bike-parking-lots/bike-parking-lot-form/bike-parking-lot-form.component';

export const routes: Routes = [

    
    //-------------------------------------- Bike Parking Lot ------------------------------------
    // Creation Form Bike parking lot
    {
        path: 'bikeparkinglot/new',
        component: BikeParkingLotFormComponent
    },

    // Update Form Bike Parking Lot
    {
        path: 'bikeparkinglot/:id/edit',
        component: BikeParkingLotFormComponent
    },
];
