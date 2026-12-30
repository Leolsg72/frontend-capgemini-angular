import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { Navbar } from './component/navbar/navbar';

import { AppToastComponent } from './component/alerts/app-toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, AppToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  protected title = signal('bike-at-tours');

  private authService = inject(AuthService);

    ngOnInit(): void {
        this.authService.loadCurrentUser().subscribe();
    }
}