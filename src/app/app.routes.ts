import { Routes } from '@angular/router';
import { BikeParkingLotFormComponent } from './bike-parking-lots/bike-parking-lot-form/bike-parking-lot-form.component';
import { UserFormComponent } from './user-form/user-form.component';

export const routes: Routes = [


    //-------------------------------------- Bike Parking Lot ------------------------------------
    // Creation Form Bike parking lot
    {
        path: 'bikeparkinglot',
        component: BikeParkingLotFormComponent
    },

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

  //------------------------------------------ User ---------------------------------------------
      // Creation Form User
            {
                path: 'user',
                component: UserFormComponent
            },

      // Creation Form User
      {
          path: 'user/new',
          component: UserFormComponent
      },

      // Update Form User
      {
          path: 'user/:id/edit',
          component: UserFormComponent
      },
];
