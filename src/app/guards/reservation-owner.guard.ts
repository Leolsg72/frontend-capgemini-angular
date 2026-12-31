
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, catchError, of, switchMap } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { ReservationService } from '../services/reservation.service';

export const reservationOwnerGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const reservationService = inject(ReservationService);
  const router = inject(Router);

  const reservationId = Number(route.paramMap.get('id'));

  // L'identifiant de la réservation dans l'URL n'est pas présent ou incompatible,
  // on redirige vers la liste des réservations
  if (!reservationId || Number.isNaN(reservationId)) {
    return router.createUrlTree(['/reservations']);
  }

  return authService.loadCurrentUser().pipe(
  switchMap(user => {

    // L'utilisateur n'est plus connecté, on le redirige vers la page d'accueil
    if (!user) {
      return of(router.createUrlTree(['/login']));
    }

    // L'utilisateur est administrateur, on le laisse passer
    if (authService.isAdmin()) {
      return of(true);
    }

    // La réservation appartient à l'utilisateur, on le laisse passer,
    // sinon on le regirige vers la liste des réservations
    return reservationService.getById(reservationId).pipe(
      map(reservation =>
        reservation.userId === user.id
          ? true
          : router.createUrlTree(['/reservations'])
      ),

      // En cas d'erreur autre, redirection vers la liste des réservations
      catchError(() => of(router.createUrlTree(['/reservations'])))
    );
  })
);
};
