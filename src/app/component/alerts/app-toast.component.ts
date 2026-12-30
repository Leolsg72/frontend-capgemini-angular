import { Component, inject } from '@angular/core';
import { ApiErrorService } from '../../services/api-error.service';

@Component({
    selector: 'app-toast',
    standalone: true,
    templateUrl: './app-toast.component.html'
})
export class AppToastComponent {

    // Access the global error service
    apiErrorService = inject(ApiErrorService);

    Object = Object;

    // Close notification
    closeApiError(): void {
        this.apiErrorService.clearError();
    }
}