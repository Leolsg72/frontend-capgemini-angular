import {AfterViewInit, Component, ViewChild,inject, OnInit, signal} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';

import { Router } from '@angular/router';

import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';
import { ApiError } from '../../../models/api-error';
import { Parking } from '../../../models/parking';
import { AuthService } from '../../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorService } from '../../../services/api-error.service';



@Component({
    selector: 'bike-parking-lots-list',
    standalone: true,
    styleUrl: './bike-parking-lots-list.component.css',
    templateUrl: './bike-parking-lots-list.component.html',
    imports: [MatTableModule, MatPaginatorModule]
})

export class BikeParkingLotsListComponent implements OnInit, AfterViewInit {
    

    private bikeParkingLotService = inject(BikeParkingLotService);
    private authService = inject(AuthService);
    private apiErrorService = inject(ApiErrorService);
    private router = inject(Router);
    displayedColumns: string[] = ['id', 'name', 'capacity', 'description', 'book'];
    dataSource = new MatTableDataSource<Parking>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;

    errorMessage = signal<string | null>(null);

    isAdmin: boolean = this.authService.isAdmin();
    
    ngOnInit(): void {

        // Add delete column id admin => add delte button
        this.displayedColumns = this.isAdmin
            ? [...this.displayedColumns, 'delete']
            : [...this.displayedColumns];

        this.bikeParkingLotService.getAll().subscribe({
            next: (page) => {
                this.dataSource.data = page.content;
            },
            error: (httpError: HttpErrorResponse) => {
                this.apiErrorService.handleError(httpError);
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

    onButtonDeleteClick(idParking: number): void {

        const confirmed = window.confirm(
            'Are you sure you want to permanently delete this parking? This action cannot be undone.'
        );

        if (!confirmed) {
            return;
        }

        this.errorMessage.set(null);

        if (this.authService.isAdmin()) {

            this.bikeParkingLotService.delete(idParking).subscribe({
                next: () => {
                    // REmove from the table
                    this.dataSource.data = this.dataSource.data.filter(
                        parking => parking.id !== idParking
                    );
                },
                error: (httpError: HttpErrorResponse) => {
                    this.apiErrorService.handleError(httpError);
                }
            })
        } else {
            this.errorMessage.set("Administrator privileges are required to delete a parking.");
            return
        }
    }

    onButtonCreateVlick(): void {
        if (this.authService.isAdmin()) {
            this.router.navigate(['/bike-parking-lot/new']);
        } else {
            this.errorMessage.set("Administrator privileges are required to create a parking.");
            return
        }
    }

    onButtonBookClick(parkingId: number): void {
        this.router.navigate(['/reservation/new'], {
        queryParams: { parkingId: parkingId }
        });
    }
}