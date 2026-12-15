import { Routes } from '@angular/router';
import { BikeParkingLotFormComponent } from './component/bike-parking-lots/bike-parking-lot-form/bike-parking-lot-form.component';
import { UserFormComponent } from './component/user/user-form/user-form.component';
import { LoginComponent } from './component/auth/login.component';
import { BikeParkingLotsListComponent } from './component/bike-parking-lots/bike-parking-lots-list/bike-parking-lots-list.component';

import { UserList } from './component/user/user-list/user-list';

export const routes: Routes = [


    //-------------------------------------- Bike Parking Lot ------------------------------------
    // Creation Form Bike parking lot
    {
        path: 'bike-parking-lot/new',
        component: BikeParkingLotFormComponent
    },

    // Update Form Bike Parking Lot
    {
        path: 'bike-parking-lot/:id/edit',
        component: BikeParkingLotFormComponent
    },

    // List parking lots
    {
        path: 'bike-parking-lot/list',
        component: BikeParkingLotsListComponent
    },

  //------------------------------------------ User ---------------------------------------------
      // Creation Form User
            {
                path: 'user/list',
                component: UserList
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

    {
        path: 'login',
        component: LoginComponent
   },
];
