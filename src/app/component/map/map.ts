import { Component, AfterViewInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';

import { BikeParkingLotService } from '../../services/bike-parking-lot.service';
import { Parking } from '../../models/parking';
import { Page } from '../../models/page';

@Component({
  selector: 'app-map',
  imports: [],
  templateUrl: './map.html',
  styleUrl: './map.css'
})
export class Map implements AfterViewInit {

  private map!: L.Map;
  private parkingService = inject(BikeParkingLotService);
  private router = inject(Router);

  private parkingIcon = L.icon({
    iconUrl: 'media/marker-icon.png',
    shadowUrl: 'media/marker-shadow.png',

    iconSize: [20, 32],       // Hauteur des icones
    iconAnchor: [10, 32],     // Pointe des markers
    popupAnchor: [0, -32],    // Position de la popup
    shadowSize: [32, 32]
  });

  private initMap(): void {

    // On limite l'accès à la ville de Tours
    const bounds = L.latLngBounds(
    [47.33, 0.65], // Limite Sud-Ouest
    [47.43, 0.76]  // Limite Nord-Est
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
          .bindPopup(parking.name);
      });
    },
    error: (error) => {
      console.error('Erreur lors du chargement des parkings :', error);
    }
  });
}

  constructor() { }

  ngAfterViewInit(): void {
    this.initMap();
    this.loadParkings();
  }
}