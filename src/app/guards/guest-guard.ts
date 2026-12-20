import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs/operators';

import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
    
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.getToken()) {
        return true;
    }

    if (authService.currentUser()) {
        return router.createUrlTree(['/']);
    }

    return authService.loadCurrentUser().pipe(
        map(user =>
            user
                ? router.createUrlTree(['/'])
                : true
        )
    );
};