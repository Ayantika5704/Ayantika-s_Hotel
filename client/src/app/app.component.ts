import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { authStore } from './store/auth.store';
import { catalogStore } from './store/catalog.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class AppComponent implements OnInit {
  ngOnInit(): void {
    void authStore.getState().hydrate();
    void catalogStore.getState().fetchRestaurantInfo();
  }
}
