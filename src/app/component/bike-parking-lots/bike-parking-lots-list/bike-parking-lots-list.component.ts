import {AfterViewInit, Component, ViewChild,inject, OnInit} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';

import { Router, RouterLink } from '@angular/router';

import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';

import { Parking } from '../../../models/parking';
import { AuthService } from '../../../services/auth.service';



@Component({
    selector: 'bike-parking-lots-list',
    standalone: true,
    styleUrl: './bike-parking-lots-list.component.css',
    templateUrl: './bike-parking-lots-list.component.html',
    imports: [MatTableModule, MatPaginatorModule, RouterLink]
})

export class BikeParkingLotsListComponent implements OnInit, AfterViewInit {
    

    private bikeParkingLotService = inject(BikeParkingLotService);
    private authService = inject(AuthService);
    private router = inject(Router);
    displayedColumns: string[] = ['id', 'name', 'capacity', 'description'];
    dataSource = new MatTableDataSource<Parking>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    
    ngOnInit(): void {
        this.bikeParkingLotService.getAll().subscribe({
            next: (page) => {
                this.dataSource.data = page.content;
            },
            error: (error) => {
                console.error('Error when gathering parkings', error);
            }
        })
    }
    
    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
    }

    onParkingClick(parkingId: number): void {
        if (this.authService.isAdmin()) {
            this.router.navigate(['/bike-parking-lot', parkingId, 'edit']);
        }
    }
}