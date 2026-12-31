import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';

import { Reservation } from '../../../models/reservation';
import { User } from '../../../models/user';
import { Parking } from '../../../models/parking';

import { ActivatedRoute, Router } from '@angular/router';
import { ReservationService } from '../../../services/reservation.service';
import { UserService } from '../../../services/user.service';
import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';
import { AuthService } from '../../../services/auth.service';
import { ApiErrorService } from '../../../services/api-error.service';

import { HttpErrorResponse } from '@angular/common/http';

/**
 * Vérifie que la date de début est strictement dans le futur.
 */
export const startDateFutureValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  const value = control.value as string | null;

  if (!value) {
    return null;
  }

  const selectedDate = new Date(value).getTime();

  if (Number.isNaN(selectedDate)) {
    return { invalidDate: true };
  }

  return selectedDate > Date.now()
    ? null
    : { startDateNotFuture: true };
};

/**
 * Vérifie que la date de fin est strictement postérieure
 * à la date de début.
 */
export const dateOrderValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  const startDate = control.get('startDate')?.value as string | null;
  const endDate = control.get('endDate')?.value as string | null;

  if (!startDate || !endDate) {
    return null;
  }

  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { invalidDate: true };
  }

  return end > start
    ? null
    : { dateOrder: true };
};

/**
 * Vérifie que la quantité est un entier strictement positif.
 */
export const positiveIntegerValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  const value = control.value;

  if (value === null || value === '') {
    return null;
  }

  const numberValue = Number(value);

  return Number.isInteger(numberValue) && numberValue > 0
    ? null
    : { positiveInteger: true };
};

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './reservation-form.component.html',
  styleUrl: './reservation-form.component.css'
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

  reservationId: number | null = null;
  parkingId: number | null = null;
  userId: number | null = null;

  reservation: Reservation | null = null;

  reservationUserName = signal<string | null>(null);
  reservationUserEmail = signal<string | null>(null);

  users = signal<User[]>([]);
  parkings = signal<Parking[]>([]);

  isSaving = signal(false);

  connectedUserRole: string | null = localStorage.getItem('role');
  isAdmin: boolean = this.connectedUserRole === 'ROLE_ADMIN';

  isReservationLocked = signal(false);

  /**
   * Valeur minimale proposée pour le calendrier de début.
   * On arrondit à la minute suivante.
   */
  minDateTime = this.toLocalDateTimeInput(
    new Date(Date.now() + 60_000)
  );

  reservationForm = this.fb.group({

    userId: this.fb.control<number | null>(
      null,
      Validators.required
    ),

    parkingId: this.fb.control<number | null>(
      null,
      Validators.required
    ),

    quantity: this.fb.control<number | null>(
      null,
      [
        Validators.required,
        positiveIntegerValidator
      ]
    ),

    startDate: this.fb.control<string | null>(
      null,
      [
        Validators.required,
        startDateFutureValidator
      ]
    ),

    endDate: this.fb.control<string | null>(
      null,
      Validators.required
    )

  }, {
    validators: dateOrderValidator
  });

  ngOnInit(): void {

    this.isAdmin = this.authService.isAdmin();

    const id = this.route.snapshot.paramMap.get('id');
    const parkingId = this.route.snapshot.queryParamMap.get('parkingId');
    const userId = this.route.snapshot.queryParamMap.get('userId');

    this.parkingId = parkingId !== null ? Number(parkingId) : null;
    this.userId = userId !== null ? Number(userId) : null;

    if (id === null) {
      this.loadCreationData();
    } else {
      this.reservationId = Number(id);
      this.loadReservationData(this.reservationId);
    }
  }

  /**
   * Convertit une date locale en valeur utilisable
   * par un input datetime-local.
   */
  private toLocalDateTimeInput(date: Date): string {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  /**
   * Convertit la valeur datetime-local en ISO 8601 UTC
   * pour l'envoi au backend.
   */
  private toIsoDate(value: string): string {
    return `${value}:00`;
}

  /**
   * Convertit une date ISO reçue du backend en date locale
   * utilisable par un input datetime-local.
   */
  private toLocalDate(value: string): string {
    return this.toLocalDateTimeInput(new Date(value));
  }

  /**
   * Fonction appelée lors de la validation du formulaire.
   */
  submit(): void {

    if (this.isSaving()) {
      return;
    }

    if (this.isReservationLocked()) {
        return;
    }

    // Actualise la validation de la date de début.
    this.reservationForm.controls.startDate.updateValueAndValidity();

    if (this.reservationForm.invalid) {
      this.reservationForm.markAllAsTouched();
      return;
    }

    const values = this.reservationForm.getRawValue();

    if (
      values.quantity === null ||
      !values.startDate ||
      !values.endDate
    ) {
      return;
    }

    const startDateIso = this.toIsoDate(values.startDate);
    const endDateIso = this.toIsoDate(values.endDate);

    this.isSaving.set(true);

    if (this.reservationId === null) {

      // CREATE RESERVATION

      const selectedUser = this.users().find(
        user => user.id === values.userId
      );

      const selectedParking = this.parkings().find(
        parking => parking.id === values.parkingId
      );

      if (!selectedUser || !selectedParking) {
        this.isSaving.set(false);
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
        startDate: startDateIso,
        endDate: endDateIso
      };

      this.reservationService.create(dto).subscribe({

        next: () => {
          this.isSaving.set(false);

          if (this.isAdmin) {
            this.router.navigate(['/reservation/list']);
          } else {
            this.router.navigate(['/my-reservations']);
          }
        },

        error: (httpError: HttpErrorResponse) => {
          this.isSaving.set(false);
          this.apiErrorService.handleError(httpError);
        }

      });

    } else {

      // UPDATE RESERVATION

      const reservation = this.reservation;

      if (!reservation) {
        this.isSaving.set(false);
        console.error('Réservation introuvable');
        return;
      }

      const dto: Reservation = {
        id: reservation.id,
        userId: reservation.userId,
        parkingId: reservation.parkingId,
        username: reservation.username,
        userEmail: reservation.userEmail,
        parkingName: reservation.parkingName,
        quantity: values.quantity,
        startDate: startDateIso,
        endDate: endDateIso
      };

      this.reservationService.update(this.reservationId, dto).subscribe({

        next: () => {
          this.isSaving.set(false);

          if (this.isAdmin) {
            this.router.navigate(['/reservation/list']);
          } else {
            this.router.navigate(['/my-reservations']);
          }
        },

        error: (httpError: HttpErrorResponse) => {
          this.isSaving.set(false);
          this.apiErrorService.handleError(httpError);
        }

      });
    }
  }

  private loadCreationData(): void {

    // Préselection du parking si un identifiant est fourni.
    if (this.parkingId !== null) {

      this.reservationForm.patchValue({
        parkingId: this.parkingId
      });

      this.reservationForm.controls.parkingId.disable();
    }

    // Chargement des utilisateurs.
    if (this.isAdmin) {

      this.userService.getAll().subscribe({

        next: page => {
          this.users.set(page.content);

          if (this.userId !== null) {
            this.reservationForm.patchValue({
              userId: this.userId
            });
          }
        },

        error: (httpError: HttpErrorResponse) => {
          this.apiErrorService.handleError(httpError);
        }

      });

    } else {

      this.authService.getMe().subscribe({

        next: user => {
          this.users.set([user]);

          this.reservationForm.patchValue({
            userId: user.id
          });

          this.reservationForm.controls.userId.disable();
        },

        error: (httpError: HttpErrorResponse) => {
          this.apiErrorService.handleError(httpError);
        }

      });
    }

    // Chargement des parkings.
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
    startDate: this.toLocalDate(reservation.startDate),
    endDate: this.toLocalDate(reservation.endDate)
  });

  // Une réservation n'est plus modifiable dès qu'elle a commencé.
  const startTimestamp = new Date(reservation.startDate).getTime();

  const isLocked =
    !Number.isFinite(startTimestamp) || startTimestamp <= Date.now();

  this.isReservationLocked.set(isLocked);

  if (isLocked) {
    this.reservationForm.disable();
  }
}
}