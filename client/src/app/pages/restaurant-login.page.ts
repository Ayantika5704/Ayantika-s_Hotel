import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { AuthShellComponent } from '../components/auth-shell.component';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'app-restaurant-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent, IconComponent],
  template: `
    <app-auth-shell
      eyebrow="Kitchen & Management"
      title="Restaurant Admin Portal"
      subtitle="Manage seasonal menu items, live kitchen orders, floor seating, and bistro settings."
    >
      <form (ngSubmit)="submit()" class="space-y-4">
        <div>
          <label class="field-label" for="admin-email">Admin Email</label>
          <input
            id="admin-email"
            type="email"
            name="email"
            [(ngModel)]="email"
            required
            placeholder="admin@restaurant.com"
            class="field"
          />
        </div>

        <div>
          <label class="field-label" for="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            name="password"
            [(ngModel)]="password"
            required
            placeholder="••••••••"
            class="field"
          />
        </div>

        @if (localError() || authError()) {
          <div class="flex items-center gap-2 rounded-xl border border-rose-600/30 bg-rose-100/70 px-3.5 py-2.5 text-xs text-rose-600">
            <app-icon name="alert" [size]="16" />
            <span>{{ localError() || authError() }}</span>
          </div>
        }

        <button type="submit" [disabled]="loading()" class="btn-primary w-full py-3">
          <app-icon name="chef" [size]="17" />
          <span>{{ loading() ? 'Authenticating...' : 'Enter Kitchen Dashboard' }}</span>
        </button>

        <!-- Demo Admin Helper -->
        <div class="rounded-2xl border border-olive-700/20 bg-olive-50/80 p-4">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-olive-700">
                Seeded Admin Credentials
              </p>
              <p class="mt-0.5 text-xs text-ink-700">
                admin&#64;restaurant.com / adminpassword123
              </p>
            </div>
            <button
              type="button"
              (click)="fillDemo()"
              class="rounded-full border border-olive-700/35 bg-white px-3 py-1 text-xs font-medium text-olive-800 hover:bg-olive-700 hover:text-cream-50 transition-colors cursor-pointer"
            >
              Demo Fill
            </button>
          </div>
        </div>
      </form>

      <div class="mt-6 flex items-center justify-between text-xs text-ink-600">
        <a routerLink="/login" class="font-medium text-olive-700 hover:underline">
          ← Back to User Login
        </a>
        <span class="text-ink-400">Admin Portal</span>
      </div>
    </app-auth-shell>
  `,
})
export class RestaurantLoginPage {
  email = '';
  password = '';
  readonly localError = signal<string>('');

  readonly loading = select(authStore, (s) => s.loading);
  readonly authError = select(authStore, (s) => s.error);

  constructor(private readonly router: Router) {
    authStore.getState().clearError();
  }

  fillDemo(): void {
    this.email = 'admin@restaurant.com';
    this.password = 'adminpassword123';
    this.localError.set('');
  }

  async submit(): Promise<void> {
    if (!this.email.trim() || !this.password) {
      this.localError.set('Please enter your admin email and password.');
      return;
    }

    this.localError.set('');
    try {
      await authStore.getState().loginRestaurant(this.email.trim(), this.password);
      await this.router.navigate(['/restaurant/dashboard']);
    } catch {
      // Handled by authError
    }
  }
}
