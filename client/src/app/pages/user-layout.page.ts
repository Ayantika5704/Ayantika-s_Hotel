import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { catalogStore } from '../store/catalog.store';
import { orderStore } from '../store/order.store';
import { reservationStore } from '../store/reservation.store';
import { IconComponent } from '../components/icon.component';
import { ReservationsDrawerComponent } from '../components/reservations-drawer.component';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    IconComponent,
    ReservationsDrawerComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-cream-50 text-ink-900">
      <!-- Top Floating Editorial Navigation -->
      <header class="sticky top-0 z-30 px-4 sm:px-8 pt-4 pb-2 pointer-events-none">
        <div class="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <a
            routerLink="/app"
            class="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-cream-300/90 bg-cream-50/90 px-4 py-2 backdrop-blur-md shadow-xs transition-colors hover:border-olive-600"
          >
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-olive-700 text-cream-50">
              <app-icon name="leaf" [size]="15" />
            </span>
            <div class="leading-none">
              <span class="block font-serif text-lg sm:text-xl font-medium tracking-tight text-ink-900">
                {{ restaurantInfo()?.name || 'Saffron & Olive' }}
              </span>
              <span class="block text-[9px] font-semibold uppercase tracking-[0.24em] text-olive-700 mt-0.5">
                Kitchen • Good Company
              </span>
            </div>
          </a>

          <!-- Top-Right Floating Pill Controls -->
          <nav
            aria-label="Customer Navigation"
            class="pointer-events-auto flex items-center gap-1 rounded-full border border-cream-300/90 bg-cream-50/92 p-1.5 backdrop-blur-md shadow-sm"
          >
            <a
              routerLink="/app/order"
              routerLinkActive="bg-olive-700 text-cream-50"
              class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-cream-200/70"
              #orderRla="routerLinkActive"
              [class.text-cream-50]="orderRla.isActive"
            >
              <app-icon name="bag" [size]="15" />
              <span>Order</span>
              @if (cartCount() > 0) {
                <span
                  class="inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  [class.bg-cream-50]="orderRla.isActive"
                  [class.text-olive-800]="orderRla.isActive"
                  [class.bg-olive-700]="!orderRla.isActive"
                  [class.text-cream-50]="!orderRla.isActive"
                >
                  {{ cartCount() }}
                </span>
              }
            </a>

            <a
              routerLink="/app/menu"
              routerLinkActive="bg-olive-700 text-cream-50"
              class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-cream-200/70"
              #menuRla="routerLinkActive"
              [class.text-cream-50]="menuRla.isActive"
            >
              <app-icon name="book-open" [size]="15" />
              <span>Menu</span>
            </a>

            <button
              type="button"
              (click)="openBookings()"
              class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-cream-200/70 cursor-pointer"
            >
              <app-icon name="calendar" [size]="15" />
              <span class="hidden sm:inline">My Bookings</span>
              <span class="sm:hidden">Bookings</span>
            </button>

            <button
              type="button"
              (click)="signOut()"
              title="Sign out"
              class="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-ink-600 transition-colors hover:bg-rose-100/70 hover:text-rose-600 cursor-pointer"
            >
              <app-icon name="logout" [size]="15" />
              <span class="hidden md:inline">Sign Out</span>
            </button>
          </nav>
        </div>
      </header>

      <!-- Main Route View -->
      <main class="flex-1 pb-28">
        <router-outlet />
      </main>

      <!-- Editorial Footer -->
      <footer class="border-t border-cream-300 bg-cream-100/70 pb-28 pt-10 px-6">
        <div class="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p class="font-serif text-2xl text-ink-900">
              {{ restaurantInfo()?.name || 'Saffron & Olive' }}
            </p>
            <p class="mt-1 text-xs uppercase tracking-[0.22em] text-olive-700">
              {{ restaurantInfo()?.address || '14 Park Street, Heritage Courtyard, Kolkata' }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-4 text-xs text-ink-600">
            <a routerLink="/app/menu" class="hover:text-olive-700 transition-colors">Seasonal Menu</a>
            <a routerLink="/app/tables" class="hover:text-olive-700 transition-colors">Reservations</a>
            <a routerLink="/app/order" class="hover:text-olive-700 transition-colors">Online Ordering</a>
            @if (user(); as u) {
              <span class="text-ink-400">Signed in as {{ u.name }}</span>
            }
            <button
              type="button"
              (click)="signOut()"
              class="rounded-full border border-cream-300 bg-white/80 px-3 py-1 font-medium text-ink-700 hover:border-rose-600/40 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </footer>

      <!-- Unified Floating Bottom Dock -->
      @if (!isOrderPage()) {
        <div class="fixed bottom-5 left-1/2 z-30 -translate-x-1/2 px-4 w-full max-w-md flex justify-center pointer-events-none">
          <div class="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-olive-800/20 bg-olive-800/95 p-1.5 text-cream-50 shadow-[0_18px_40px_-10px_rgba(47,55,38,0.45)] backdrop-blur-md">
            <a
              routerLink="/app/tables"
              class="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition-colors"
              [class.bg-cream-50]="cartCount() === 0"
              [class.text-olive-900]="cartCount() === 0"
              [class.hover:bg-olive-700]="cartCount() > 0"
            >
              <app-icon name="calendar" [size]="16" />
              <span>Book a table</span>
            </a>

            @if (cartCount() > 0) {
              <a
                routerLink="/app/order"
                class="inline-flex items-center gap-2 rounded-full bg-cream-50 px-5 py-2.5 text-xs sm:text-sm font-semibold text-olive-900 transition-transform hover:scale-[1.02]"
              >
                <app-icon name="bag" [size]="16" />
                <span>View Order ({{ cartTotal() | currency:'INR':'symbol':'1.0-0' }})</span>
              </a>
            }
          </div>
        </div>
      }

      <app-reservations-drawer />
    </div>
  `,
})
export class UserLayoutPage implements OnInit {
  private readonly router = inject(Router);

  readonly restaurantInfo = select(catalogStore, (s) => s.restaurantInfo);
  readonly cartItems = select(orderStore, (s) => s.items);
  readonly user = select(authStore, (s) => s.user);

  readonly currentUrl = signal<string>(this.router.url);

  readonly cartCount = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0)
  );
  readonly cartTotal = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.food.price * item.quantity, 0)
  );
  readonly isOrderPage = computed(() => this.currentUrl().startsWith('/app/order'));

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe((e) => {
        this.currentUrl.set(e.urlAfterRedirects);
      });
  }

  ngOnInit(): void {
    void catalogStore.getState().fetchAll();
  }

  openBookings(): void {
    if (authStore.getState().role === 'user') {
      void reservationStore.getState().fetchUserReservations();
    }
    reservationStore.getState().setDrawerOpen(true);
  }

  async signOut(): Promise<void> {
    await authStore.getState().logoutUser();
    reservationStore.getState().clearReservations();
    await this.router.navigate(['/login']);
  }
}
