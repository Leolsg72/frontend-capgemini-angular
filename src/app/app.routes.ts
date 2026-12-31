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
import { ReservationListComponent } from './component/reservation/reservation-list/reservation-list.component';
import { Profile } from './component/auth/profile/profile';
import { RegisterForm } from './component/auth/register-form/register-form';
import { HomePage } from './component/home-page/home-page';
import { Docs } from './component/docs/docs';
import { reservationOwnerGuard } from './guards/reservation-owner.guard';

export const routes: Routes = [

    //------------------------------------------ Index ---------------------------------------------
    {
        path: '',
        component: HomePage
    },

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

    //------------------------------------------ Auth ---------------------------------------------
    // Login page
    {
        path: 'login',
        canActivate: [guestGuard],
        component: LoginForm
    },

    // Profile page
    {
        path: 'profile',
        canActivate: [authenticatedGuard],
        component: Profile
    },

    // Registration page
    {
        path: 'register',
        canActivate: [guestGuard],
        component: RegisterForm
    },

    //------------------------------------------ Map ---------------------------------------------
    {
        path: 'map',
        canActivate: [authenticatedGuard],
        component: Map
    },

    //------------------------------------------ Reservation ---------------------------------------------
    // Creation Form Reservation
    {
        path: 'reservation/new',
        canActivate: [authenticatedGuard],
        component: ReservationFormComponent
    },
   
    // Update Form Reservation
    {
        path: 'reservation/:id/edit',
        canActivate: [reservationOwnerGuard],
        component: ReservationFormComponent
    },

    // All reservations
    {
        path: 'reservation/list',
        canActivate: [adminGuard],
        component:ReservationListComponent,
        data: { scope: 'all' }
    },

    // Reservations of connected user
    {
        path: 'my-reservations',
        canActivate: [authenticatedGuard],
        component: ReservationListComponent,
        data: { scope: 'mine' }
    },

    // Reservations of a particular user
    {
        path: 'user/:userId/reservations',
        canActivate: [adminGuard],
        component: ReservationListComponent,
        data: { scope: 'user' }
    },

    // Reservations of a particular parking
    {
        path: 'bike-parking-lots/:parkingId/reservations',
        canActivate: [adminGuard],
        component: ReservationListComponent,
        data: { scope: 'parking' }
    },

    //------------------------------------------ Documentation ---------------------------------------------
    {
        path: 'docs',
        canActivate: [adminGuard],
        component: Docs
    }
];