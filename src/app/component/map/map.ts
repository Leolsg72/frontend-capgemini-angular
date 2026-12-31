import { Component, AfterViewInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';

import { BikeParkingLotService } from '../../services/bike-parking-lot.service';
import { ApiError } from '../../models/api-error';

import { Parking } from '../../models/parking';
import { Page } from '../../models/page';
import { ApiErrorService } from '../../services/api-error.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-map',
  imports: [],
  templateUrl: './map.html',
  styleUrl: './map.css'
})
export class Map implements AfterViewInit {

  private map!: L.Map;
  private parkingService = inject(BikeParkingLotService);
  private apiErrorService = inject(ApiErrorService);
  private router = inject(Router);

  private parkingIcon = L.icon({
    iconUrl: 'marker-icon.png',
    shadowUrl: 'marker-shadow.png',

    iconSize: [20, 32],       // Hauteur des icones
    iconAnchor: [10, 32],     // Pointe des markers
    popupAnchor: [0, -32],    // Position de la popup
    shadowSize: [32, 32]
  });

  private initMap(): void {

    // On limite l'accès à la ville de Tours
    const bounds = L.latLngBounds(
    [47.175141, 0.179642], // Limite Sud-Ouest
    [47.599677, 1.281317]  // Limite Nord-Est
    );

    // Position initiale de la carte au chargement sur la ville de Tours 
    this.map = L.map('map', {
      center: [ 47.384942, 0.688072 ],
      maxBounds: bounds,
      maxBoundsViscosity: 1.0,
      zoom: 11
    });

    // Chargement des tuiles de la carte
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 11,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });

    tiles.addTo(this.map);
  }

  // Chargement et affichage des parkings sur la carte
  private loadParkings(): void {

  this.parkingService.getAll().subscribe({
    next: (page: Page<Parking>) => {

      page.content.forEach(parking => {

        const latitude = Number(parking.coordinate.latitude);
        const longitude = Number(parking.coordinate.longitude);

        L.marker([latitude, longitude], {
          icon: this.parkingIcon
        })
          .addTo(this.map)
          .bindPopup(`
            <div class="popup-content">

              <h3 class="popup-title">${parking.name}</h3>

              <div class="popup-description">

                <p><strong>Capacity:</strong> ${parking.capacity}</p>

                <p><strong>Description:</strong> ${parking.description}</p>

                <div class="popup-bottom-row">

                  <div class="popup-coordinate-block">
                    <p><strong>Coordinate:</strong></p>

                    <div class="popup-coordinates">
                      <p>Latitude: ${Number(parking.coordinate.latitude).toFixed(2)}</p>
                      <p>Longitude: ${Number(parking.coordinate.longitude).toFixed(2)}</p>
                    </div>
                  </div>

                  <div class="popup-actions">
                    <button
                      type="button"
                      class="app-button book-button"
                    >
                      Book
                    </button>
                  </div>

                </div>
              </div>
            </div>
          `)
          
          // Listen for popup opening
          .on('popupopen', (event: L.PopupEvent) => {

            const popupElement = event.popup.getElement();

            if (!popupElement) {
              return;
            }

            // Retrieve the booking button
            const button = popupElement.querySelector('.book-button');

            if (!button) {
              return;
            }

            // Add click event
            button.addEventListener('click', () => {
              if(parking.id === null) {
                console.error("Parking needs to have an id");
              }else {
                this.onButtonBookClick(parking.id);
              }
              
            });

          });
          
      });
    },
    error: (httpError: HttpErrorResponse) => {
        this.apiErrorService.handleError(httpError);
    }
});

}

  constructor() { }

  ngAfterViewInit(): void {
    this.initMap();
    this.loadParkings();
  }

  

  onButtonBookClick(parkingId: number): void {
    this.router.navigate(['/reservation/new'], {
      queryParams: { parkingId: parkingId }
    });
  }
}