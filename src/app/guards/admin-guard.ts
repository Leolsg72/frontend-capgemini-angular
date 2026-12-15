import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs/operators';

import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {

    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.getToken()) {
        return router.createUrlTree(['/']);
    }

    const currentUser = authService.currentUser();

    if (currentUser) {
        return currentUser.role === 'ROLE_ADMIN'
            ? true
            : router.createUrlTree(['/']);
    }

    return authService.loadCurrentUser().pipe(
        map(user =>
            user?.role === 'ROLE_ADMIN'
                ? true
                : router.createUrlTree(['/'])
        )
    );
};