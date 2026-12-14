import {Component, inject} from '@angular/core';
import {MatTableModule} from '@angular/material/table';

import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';

import { map } from 'rxjs';



@Component({
    selector: 'bike-parking-lots-list',
    styleUrl: './bike-parking-lots-list.component.css',
    templateUrl: './bike-parking-lots-list.component.html',
    imports: [MatTableModule]
})

export class BikeParkingLotsListComponent {
    private bikeParkingLotService = inject(BikeParkingLotService);
    displayedColumns: string[] = ['id', 'name', 'capacity', 'description'];
    
    dataSource$ = this.bikeParkingLotService.getAll().pipe(
        map(page => page.content)
    );

    
    
}