import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { select } from '../core/store-signal';
import { catalogStore } from '../store/catalog.store';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    <div class="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-cream-50">
      <!-- Left: Editorial Cream Form Panel -->
      <div class="relative lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 overflow-hidden">
        <!-- Subtle top botanical olive branch accent -->
        <svg
          class="pointer-events-none absolute -top-10 -right-12 w-56 h-56 text-olive-400/20"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M20 180C60 120 110 70 180 25" stroke="currentColor" stroke-width="1.5" />
          <ellipse cx="75" cy="115" rx="18" ry="8" transform="rotate(-35 75 115)" stroke="currentColor" stroke-width="1.2" />
          <ellipse cx="115" cy="82" rx="18" ry="8" transform="rotate(-25 115 82)" stroke="currentColor" stroke-width="1.2" />
          <ellipse cx="145" cy="52" rx="15" ry="7" transform="rotate(-15 145 52)" stroke="currentColor" stroke-width="1.2" />
          <ellipse cx="100" cy="118" rx="16" ry="7" transform="rotate(20 100 118)" stroke="currentColor" stroke-width="1.2" />
          <ellipse cx="138" cy="88" rx="16" ry="7" transform="rotate(25 138 88)" stroke="currentColor" stroke-width="1.2" />
        </svg>

        <header class="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <a routerLink="/login" class="group inline-flex flex-col">
            <span class="font-serif text-2xl sm:text-3xl tracking-tight text-ink-900 group-hover:text-olive-700 transition-colors">
              {{ restaurantName() }}
            </span>
            <span class="text-[10px] font-semibold uppercase tracking-[0.26em] text-olive-700">
              Indian Kitchen • Good Company
            </span>
          </a>

          <!-- Prominent Portal Switcher: User Login (Default) vs Admin Login (Side Option) -->
          <div
            aria-label="Portal Selector"
            class="inline-flex items-center gap-1 rounded-full border border-cream-300 bg-white/85 p-1 shadow-xs"
          >
            <a
              routerLink="/login"
              routerLinkActive="bg-olive-700 text-cream-50"
              #userTab="routerLinkActive"
              class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-cream-200/70"
              [class.text-cream-50]="userTab.isActive"
            >
              <app-icon name="user" [size]="14" />
              <span>User Login</span>
            </a>
            <a
              routerLink="/restaurant/login"
              routerLinkActive="bg-olive-700 text-cream-50"
              #adminTab="routerLinkActive"
              class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-cream-200/70"
              [class.text-cream-50]="adminTab.isActive"
            >
              <app-icon name="chef" [size]="14" />
              <span>Admin Login</span>
            </a>
          </div>
        </header>

        <main class="relative z-10 my-auto py-10 max-w-md w-full mx-auto">
          <p class="section-eyebrow mb-2">{{ eyebrow() }}</p>
          <h1 class="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-ink-900 leading-[1.08]">
            {{ title() }}
          </h1>
          <p class="mt-3 text-sm text-ink-600 leading-relaxed">
            {{ subtitle() }}
          </p>

          <div class="mt-8">
            <ng-content />
          </div>
        </main>

        <footer class="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream-300/80 pt-5 text-xs text-ink-400">
          <span>{{ restaurantInfo()?.address || '14 Park Street, Heritage Courtyard, Kolkata' }}</span>
          <span>{{ restaurantInfo()?.opening_Time || '12:00 PM' }} – {{ restaurantInfo()?.closing_Time || '11:30 PM' }}</span>
        </footer>
      </div>

      <!-- Right: Curated Plated Food Photograph + Organic Olive Overlay -->
      <div class="relative hidden lg:flex lg:col-span-6 overflow-hidden bg-olive-800">
        <img
          src="/images/auth-plate.jpg"
          alt="Seasonal plated botanical dishes on warm cream linen"
          class="absolute inset-0 h-full w-full object-cover opacity-90"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-olive-900/85 via-olive-900/25 to-olive-900/20"></div>

        <!-- Organic curved olive corner -->
        <div
          class="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-olive-700/80 backdrop-blur-xs flex items-end justify-start p-14"
        >
          <div class="text-cream-50 max-w-[170px]">
            <p class="text-[10px] font-semibold uppercase tracking-[0.26em] text-cream-200/90">
              Seasonal Bistro
            </p>
            <p class="mt-2 font-serif italic text-xl leading-snug">
              Good food brings people together.
            </p>
          </div>
        </div>

        <div class="relative z-10 mt-auto p-12 text-cream-50 max-w-lg">
          <p class="text-[11px] font-semibold uppercase tracking-[0.26em] text-cream-200">
            Tandoor &amp; Hearth
          </p>
          <blockquote class="mt-3 font-serif italic text-4xl leading-tight">
            “Simple Spices, Brighter Days.”
          </blockquote>
          <p class="mt-4 text-sm text-cream-100/85 leading-relaxed">
            Sign in to explore our seasonal Indian menu, place delivery orders, or reserve an intimate courtyard table.
          </p>
        </div>
      </div>
    </div>
  `,
})
export class AuthShellComponent {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();

  readonly restaurantInfo = select(catalogStore, (s) => s.restaurantInfo);

  restaurantName(): string {
    return this.restaurantInfo()?.name || 'Saffron & Olive';
  }
}
