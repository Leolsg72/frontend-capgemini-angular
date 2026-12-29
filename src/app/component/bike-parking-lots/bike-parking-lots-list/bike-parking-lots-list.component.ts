import {AfterViewInit, Component, ViewChild,inject, OnInit, signal} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';

import { Router } from '@angular/router';

import { BikeParkingLotService } from '../../../services/bike-parking-lot.service';

import { Parking } from '../../../models/parking';
import { AuthService } from '../../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';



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

    onButtonDeleteClick(idParking: number): void {

        this.errorMessage.set(null);

        if (this.authService.isAdmin()) {

            this.bikeParkingLotService.delete(idParking).subscribe({
                next: () => {
                    // REmove from the table
                    this.dataSource.data = this.dataSource.data.filter(
                        parking => parking.id !== idParking
                    );
                },
                error: (error: HttpErrorResponse) => {
                    if (error.status === 403) {
                        this.errorMessage.set("Administrator privileges are required to delete this bike parking lot.");
                    } else if (error.status === 404) {
                        console.log("error 404");
                        this.errorMessage.set("The requested bike parking lot could not be found.");
                    } else if (error.status === 0) {
                        this.errorMessage.set("The server is currently unavailable.");
                    } else {
                        this.errorMessage.set("Somethong went wring when trying to delete this bike parking lot.");
                    }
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