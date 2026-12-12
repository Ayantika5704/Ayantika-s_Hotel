import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { AuthShellComponent } from '../components/auth-shell.component';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent, IconComponent],
  template: `
    <app-auth-shell
      eyebrow="Guest Sign In"
      title="Welcome back to the table."
      subtitle="Sign in to reserve tables, manage upcoming bookings, and streamline your supper orders."
    >
      <form (ngSubmit)="submit()" class="space-y-4">
        <div>
          <label class="field-label" for="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            [(ngModel)]="email"
            required
            placeholder="ananya@example.in"
            class="field"
          />
        </div>

        <div>
          <label class="field-label" for="login-password">Password</label>
          <input
            id="login-password"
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
          <span>{{ loading() ? 'Signing in...' : 'Sign In' }}</span>
          <app-icon name="arrow-right" [size]="16" />
        </button>

        <!-- Demo Helper Box -->
        <div class="rounded-2xl border border-olive-700/20 bg-olive-50/80 p-4">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-olive-700">
                University Demo Account
              </p>
              <p class="mt-0.5 text-xs text-ink-700">
                guest&#64;saffronandolive.in / guestpassword123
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

      <div class="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-600">
        <span>
          New to Saffron &amp; Olive?
          <a routerLink="/register" class="font-semibold text-olive-700 hover:underline">
            Create an account
          </a>
        </span>
        <a
          routerLink="/restaurant/login"
          class="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white/80 px-3 py-1 font-medium text-ink-800 hover:border-olive-700 hover:text-olive-800 transition-colors"
        >
          <app-icon name="chef" [size]="13" />
          <span>Admin Login →</span>
        </a>
      </div>
    </app-auth-shell>
  `,
})
export class LoginPage {
  email = '';
  password = '';
  readonly localError = signal<string>('');

  readonly loading = select(authStore, (s) => s.loading);
  readonly authError = select(authStore, (s) => s.error);

  constructor(private readonly router: Router) {
    authStore.getState().clearError();
  }

  fillDemo(): void {
    this.email = 'guest@saffronandolive.in';
    this.password = 'guestpassword123';
    this.localError.set('');
  }

  async submit(): Promise<void> {
    if (!this.email.trim() || !this.password) {
      this.localError.set('Please enter your email and password.');
      return;
    }

    this.localError.set('');
    try {
      await authStore.getState().loginUser(this.email.trim(), this.password);
      await this.router.navigate(['/app']);
    } catch {
      // Handled by authError
    }
  }
}
