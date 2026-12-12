import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { reservationStore } from '../store/reservation.store';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-reservations-drawer',
  standalone: true,
  imports: [DatePipe, RouterLink, IconComponent],
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex justify-end bg-ink-900/40 backdrop-blur-xs"
        (click)="close()"
      >
        <aside
          class="flex h-full w-full max-w-md flex-col border-l border-cream-300 bg-cream-50 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-cream-300 px-6 py-5">
            <div>
              <p class="section-eyebrow">Guest Ledger</p>
              <h2 class="font-serif text-2xl font-medium text-ink-900">
                My Bookings
              </h2>
            </div>
            <button
              type="button"
              (click)="close()"
              class="rounded-full p-2 text-ink-600 hover:bg-cream-200 hover:text-ink-900 cursor-pointer"
              aria-label="Close bookings drawer"
            >
              <app-icon name="close" [size]="20" />
            </button>
          </div>

          @if (user(); as u) {
            <div class="border-b border-cream-300 bg-cream-100/70 px-6 py-4 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-ink-900">{{ u.name }}</p>
                <p class="truncate text-xs text-ink-600">{{ u.email }}</p>
              </div>
              <button
                type="button"
                (click)="signOut()"
                class="btn-secondary px-3.5 py-1.5 text-xs"
              >
                <app-icon name="logout" [size]="14" />
                <span>Sign out</span>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              @if (loading()) {
                <p class="py-10 text-center text-sm text-ink-400">
                  Loading your table reservations...
                </p>
              } @else if (reservations().length === 0) {
                <div class="rounded-2xl border border-dashed border-cream-300 bg-white/60 p-8 text-center">
                  <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-olive-100 text-olive-700">
                    <app-icon name="calendar" [size]="22" />
                  </div>
                  <h3 class="font-serif text-xl text-ink-900">No active reservations</h3>
                  <p class="mt-1.5 text-xs text-ink-600">
                    Explore our sunlit dining rooms and reserve a table for your next gathering.
                  </p>
                  <a
                    routerLink="/app/tables"
                    (click)="close()"
                    class="btn-primary mt-5 text-xs"
                  >
                    Browse Tables
                  </a>
                </div>
              } @else {
                @for (res of reservations(); track res._id) {
                  <div class="card p-4 space-y-3">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <p class="font-serif text-xl font-medium text-ink-900">
                          Table #{{ res.table?.tableNumber ?? '—' }}
                        </p>
                        <p class="text-xs text-ink-600">
                          Floor {{ res.table?.floor ?? 1 }} • Seats {{ res.table?.capacity ?? 2 }}
                        </p>
                      </div>
                      <span
                        class="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                        [class.bg-sage-100]="res.status === 'confirmed'"
                        [class.text-sage-600]="res.status === 'confirmed'"
                        [class.bg-amber-100]="res.status === 'pending'"
                        [class.text-amber-600]="res.status === 'pending'"
                        [class.bg-rose-100]="res.status === 'cancelled'"
                        [class.text-rose-600]="res.status === 'cancelled'"
                      >
                        {{ res.status }}
                      </span>
                    </div>

                    <div class="flex items-center gap-4 text-xs text-ink-600 pt-1 border-t border-cream-200">
                      <span class="inline-flex items-center gap-1.5">
                        <app-icon name="calendar" [size]="14" className="text-olive-700" />
                        {{ res.date | date:'EEE, MMM d, y' }}
                      </span>
                      <span class="inline-flex items-center gap-1.5">
                        <app-icon name="clock" [size]="14" className="text-olive-700" />
                        {{ res.time }}
                      </span>
                    </div>

                    <div class="flex justify-end">
                      <button
                        type="button"
                        [disabled]="submitting()"
                        (click)="cancel(res._id)"
                        class="inline-flex items-center gap-1.5 rounded-full border border-rose-600/25 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                      >
                        <app-icon name="trash" [size]="13" />
                        <span>Cancel Booking</span>
                      </button>
                    </div>
                  </div>
                }
              }
            </div>
          } @else {
            <div class="flex-1 flex flex-col items-center justify-center px-8 text-center">
              <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-olive-100 text-olive-700">
                <app-icon name="user" [size]="24" />
              </div>
              <h3 class="font-serif text-2xl text-ink-900">Sign in to view bookings</h3>
              <p class="mt-2 text-sm text-ink-600">
                Keep track of upcoming table reservations and manage your evening with us.
              </p>
              <a routerLink="/login" (click)="close()" class="btn-primary mt-6">
                Sign In to Continue
              </a>
            </div>
          }
        </aside>
      </div>
    }
  `,
})
export class ReservationsDrawerComponent implements OnInit {
  readonly open = select(reservationStore, (s) => s.drawerOpen);
  readonly reservations = select(reservationStore, (s) => s.reservations);
  readonly loading = select(reservationStore, (s) => s.loading);
  readonly submitting = select(reservationStore, (s) => s.submitting);
  readonly user = select(authStore, (s) => s.user);

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    if (authStore.getState().role === 'user') {
      void reservationStore.getState().fetchUserReservations();
    }
  }

  close(): void {
    reservationStore.getState().setDrawerOpen(false);
  }

  async cancel(id: string): Promise<void> {
    await reservationStore.getState().cancelReservation(id);
  }

  async signOut(): Promise<void> {
    await authStore.getState().logoutUser();
    reservationStore.getState().clearReservations();
    this.close();
    await this.router.navigate(['/login']);
  }
}
