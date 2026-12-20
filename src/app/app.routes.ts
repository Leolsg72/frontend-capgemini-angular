import { Routes } from '@angular/router';
import { BikeParkingLotFormComponent } from './component/bike-parking-lots/bike-parking-lot-form/bike-parking-lot-form.component';
import { UserFormComponent } from './component/user/user-form/user-form.component';
import { BikeParkingLotsListComponent } from './component/bike-parking-lots/bike-parking-lots-list/bike-parking-lots-list.component';
import { LoginForm } from './component/auth/login-form/login-form';

import { UserList } from './component/user/user-list/user-list';
import { adminGuard } from './guards/admin-guard';
import { authenticatedGuard } from './guards/authenticated-guard';
import { guestGuard } from './guards/guest-guard';

import { Map } from './component/map/map';
import { ReservationFormComponent } from './component/reservation/reservation-form/reservation-form.component';

export const routes: Routes = [


    //-------------------------------------- Bike Parking Lot ------------------------------------
    // Creation Form Bike parking lot
    {
        path: 'bike-parking-lot/new',
        canActivate: [adminGuard],
        component: BikeParkingLotFormComponent
    },

    // Update Form Bike Parking Lot
    {
        path: 'bike-parking-lot/:id/edit',
        canActivate: [adminGuard],
        component: BikeParkingLotFormComponent
    },

    // List parking lots
    {
        path: 'bike-parking-lot/list',
        canActivate: [authenticatedGuard],
        component: BikeParkingLotsListComponent
    },

  //------------------------------------------ User ---------------------------------------------
    // List of users
    {
        path: 'user/list',
        canActivate: [adminGuard],
        component: UserList
    },

    // Creation Form User
    {
        path: 'user/new',
        canActivate: [adminGuard],
        component: UserFormComponent
    },

    // Update Form User
    {
        path: 'user/:id/edit',
        canActivate: [adminGuard],
        component: UserFormComponent
    },

    {
        path: 'login',
        canActivate: [guestGuard],
        component: LoginForm
    },

    {
        path: 'map',
        canActivate: [authenticatedGuard],
        component: Map
    },

    /*
    {
        path: 'register',
        canActivate: [guestGuard],
        component: RegisterForm
    },

    {
        path: 'profil',
        canActivate: [authenticatedGuard],
        component: Profil
    },
    */

    //------------------------------------------ Reservation ---------------------------------------------
   // Creation Form Reservation
    {
        path: 'reservation/new',
        component: ReservationFormComponent
    },
   
    // Update Form Reservation
    {
        path: 'reservation/:id/edit',
        component: ReservationFormComponent
    },

];
