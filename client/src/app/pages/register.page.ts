import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { AuthShellComponent } from '../components/auth-shell.component';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent, IconComponent],
  template: `
    <app-auth-shell
      eyebrow="Create Guest Profile"
      title="Join us for good company."
      subtitle="Create your guest profile to reserve sunlit tables and view your dining ledger anytime."
    >
      <form (ngSubmit)="submit()" class="space-y-4">
        <div>
          <label class="field-label" for="reg-name">Full Name</label>
          <input
            id="reg-name"
            name="name"
            [(ngModel)]="name"
            required
            placeholder="Ananya Chatterjee"
            class="field"
          />
        </div>

        <div>
          <label class="field-label" for="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            name="email"
            [(ngModel)]="email"
            required
            placeholder="ananya@example.in"
            class="field"
          />
        </div>

        <div>
          <label class="field-label" for="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            name="password"
            [(ngModel)]="password"
            required
            minlength="6"
            placeholder="At least 6 characters"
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
          <span>{{ loading() ? 'Creating account...' : 'Create Account' }}</span>
          <app-icon name="arrow-right" [size]="16" />
        </button>
      </form>

      <div class="mt-6 flex items-center justify-between text-xs text-ink-600">
        <span>
          Already registered?
          <a routerLink="/login" class="font-semibold text-olive-700 hover:underline">
            Sign in
          </a>
        </span>
        <a routerLink="/restaurant/login" class="font-medium text-ink-700 hover:text-olive-700">
          Kitchen Admin →
        </a>
      </div>
    </app-auth-shell>
  `,
})
export class RegisterPage {
  name = '';
  email = '';
  password = '';
  readonly localError = signal<string>('');

  readonly loading = select(authStore, (s) => s.loading);
  readonly authError = select(authStore, (s) => s.error);

  constructor(private readonly router: Router) {
    authStore.getState().clearError();
  }

  async submit(): Promise<void> {
    if (!this.name.trim() || !this.email.trim() || this.password.length < 6) {
      this.localError.set('Please enter your name, email, and a 6+ character password.');
      return;
    }

    this.localError.set('');
    try {
      await authStore
        .getState()
        .registerUser(this.name.trim(), this.email.trim(), this.password);
      await this.router.navigate(['/app']);
    } catch {
      // Handled by authError
    }
  }
}
