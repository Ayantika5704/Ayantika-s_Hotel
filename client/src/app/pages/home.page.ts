import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Food, FoodCategory } from '../core/models';
import { select } from '../core/store-signal';
import { catalogStore } from '../store/catalog.store';
import { FoodCardComponent } from '../components/food-card.component';
import { IconComponent } from '../components/icon.component';

const COURSE_SECTIONS: { key: FoodCategory; label: string; subtitle: string }[] = [
  { key: 'starters', label: 'Starters', subtitle: 'Small plates to awaken the palate' },
  { key: 'main', label: 'Mains', subtitle: 'Hearth-roasted & seasonal plates' },
  { key: 'sides', label: 'Sides', subtitle: 'For the center of the table' },
  { key: 'desserts', label: 'Desserts', subtitle: 'Warm pastry & botanical sweets' },
];

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, FoodCardComponent, IconComponent],
  template: `
    <!-- Editorial Hero with Organic Olive Curved Backdrop -->
    <section class="relative overflow-hidden pt-6 pb-16 sm:pb-24">
      <!-- Organic Curved Olive Backdrop Top-Right -->
      <div
        class="pointer-events-none absolute -top-24 -right-24 h-[340px] w-[340px] sm:h-[460px] sm:w-[460px] rounded-full bg-olive-700/92"
        aria-hidden="true"
      ></div>
      <div
        class="pointer-events-none hidden lg:flex absolute top-14 right-14 z-10 max-w-[180px] flex-col text-right text-cream-50"
      >
        <span class="text-[10px] font-semibold uppercase tracking-[0.26em] text-cream-200">
          Kitchen • Good Company
        </span>
        <p class="mt-2 font-serif italic text-2xl leading-snug">
          Good food brings people together.
        </p>
      </div>

      <!-- Delicate Botanical SVG Olive Branch -->
      <svg
        class="pointer-events-none absolute top-28 left-4 w-44 h-44 text-olive-400/25 hidden md:block"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <path d="M25 170C70 120 115 80 175 30" stroke="currentColor" stroke-width="1.5" />
        <ellipse cx="70" cy="118" rx="20" ry="8" transform="rotate(-35 70 118)" stroke="currentColor" stroke-width="1.2" />
        <ellipse cx="105" cy="88" rx="18" ry="7" transform="rotate(-25 105 88)" stroke="currentColor" stroke-width="1.2" />
        <ellipse cx="140" cy="58" rx="16" ry="6" transform="rotate(-15 140 58)" stroke="currentColor" stroke-width="1.2" />
        <ellipse cx="95" cy="122" rx="17" ry="7" transform="rotate(22 95 122)" stroke="currentColor" stroke-width="1.2" />
        <ellipse cx="132" cy="92" rx="16" ry="7" transform="rotate(25 132 92)" stroke="currentColor" stroke-width="1.2" />
      </svg>

      <div class="relative z-10 mx-auto max-w-6xl px-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Left Editorial Typography & Hours Card -->
          <div class="lg:col-span-6 space-y-6 pt-4">
            <div class="inline-flex items-center gap-2.5 rounded-full border border-cream-300 bg-white/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-olive-700">
              <span class="h-1.5 w-1.5 rounded-full bg-olive-700"></span>
              <span>Indian Botanical Bistro &amp; Tandoor</span>
            </div>

            <h1 class="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-ink-900 leading-[1.02]">
              Saffron <span class="italic font-normal text-olive-700">&amp;</span> Olive
            </h1>

            <p class="font-serif italic text-2xl sm:text-3xl text-olive-800">
              “Simple Spices, Brighter Days.”
            </p>

            <p class="text-base text-ink-600 leading-relaxed max-w-xl">
              {{ restaurantInfo()?.description || 'A contemporary Indian botanical bistro celebrating heirloom spices, charcoal-hearth tandoor craft, coastal curries, and unhurried hospitality.' }}
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a routerLink="/app/menu" class="btn-primary px-6 py-3">
                <app-icon name="book-open" [size]="17" />
                <span>Explore Full Menu</span>
              </a>
              <a routerLink="/app/tables" class="btn-secondary px-6 py-3">
                <app-icon name="calendar" [size]="17" />
                <span>Reserve a Table</span>
              </a>
            </div>

            <!-- Restaurant Hours & Contact Card -->
            <div class="card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div class="flex items-start gap-2.5">
                <app-icon name="clock" [size]="16" className="text-olive-700 mt-0.5 shrink-0" />
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Hours Daily</p>
                  <p class="mt-0.5 text-xs font-medium text-ink-900">
                    {{ restaurantInfo()?.opening_Time || '12:00 PM' }} – {{ restaurantInfo()?.closing_Time || '11:30 PM' }}
                  </p>
                </div>
              </div>

              <div class="flex items-start gap-2.5">
                <app-icon name="map-pin" [size]="16" className="text-olive-700 mt-0.5 shrink-0" />
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Location</p>
                  <p class="mt-0.5 text-xs font-medium text-ink-900 line-clamp-2">
                    {{ restaurantInfo()?.address || '14 Park Street, Heritage Courtyard, Kolkata' }}
                  </p>
                </div>
              </div>

              <div class="flex items-start gap-2.5">
                <app-icon name="phone" [size]="16" className="text-olive-700 mt-0.5 shrink-0" />
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Concierge</p>
                  <p class="mt-0.5 text-xs font-medium text-ink-900">
                    {{ restaurantInfo()?.phone || '+91 98300 41289' }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Bistro Photograph -->
          <div class="lg:col-span-6 relative">
            <div class="relative rounded-[2.25rem] overflow-hidden border border-cream-300 shadow-[0_24px_60px_-15px_rgba(47,55,38,0.22)] aspect-[4/4.3]">
              <img
                [src]="restaurantInfo()?.image || '/images/hero-bistro.jpg'"
                alt="The Hart & Olive sunlit dining room"
                class="h-full w-full object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent"></div>
              <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-cream-50">
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-[0.24em] text-cream-200">
                    Food for Good Company
                  </p>
                  <p class="font-serif text-2xl">Warmth, linen &amp; seasonal hearth</p>
                </div>
                <span class="rounded-full bg-cream-50/90 px-3.5 py-1.5 text-xs font-semibold text-olive-800 backdrop-blur-xs">
                  {{ availableTablesCount() }} Tables Open
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Embedded Editorial Multi-Column Printed Menu Preview -->
    <section class="relative py-16 sm:py-20 border-y border-cream-300 bg-cream-100/55">
      <div class="mx-auto max-w-6xl px-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p class="section-eyebrow">Seasonal Carte</p>
            <h2 class="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink-900">
              From Our Kitchen <span class="italic font-normal text-olive-700">&amp;</span> Hearth
            </h2>
            <p class="mt-2 text-sm text-ink-600 max-w-xl">
              Crafted each morning with peak-season produce. Add dishes directly to your basket or browse our complete cellar &amp; beverages.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 text-xs text-ink-600">
            <span class="inline-flex items-center gap-1.5"><span class="dietary-pill">V</span> Vegetarian</span>
            <span class="inline-flex items-center gap-1.5"><span class="dietary-pill">VG</span> Vegan</span>
            <span class="inline-flex items-center gap-1.5"><span class="dietary-pill">GF</span> Gluten-Free</span>
          </div>
        </div>

        <!-- Two-Column Editorial Menu + Floating Ceramic Plate Accents -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div class="lg:col-span-8 space-y-12">
            @for (section of courseSections; track section.key) {
              @if (foodsByCategory(section.key).length > 0) {
                <div>
                  <div class="mb-4">
                    <h3 class="menu-section-heading">{{ section.label }}</h3>
                    <p class="mt-1 text-xs italic font-serif text-ink-400 text-base">{{ section.subtitle }}</p>
                  </div>

                  <div class="rounded-2xl border border-cream-300/90 bg-cream-50/90 px-5 sm:px-7 py-2 shadow-xs">
                    @for (dish of foodsByCategory(section.key); track dish._id) {
                      <app-food-card [food]="dish" variant="editorial" [showThumbnail]="false" />
                    }
                  </div>
                </div>
              }
            }
          </div>

          <!-- Floating Ceramic Plate Photography Sidebar -->
          <div class="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div class="card p-4 bg-cream-50/95">
              <div class="aspect-square overflow-hidden rounded-full border-4 border-cream-200 shadow-md mx-auto max-w-[260px]">
                <img
                  src="/images/dish-sea-bass.jpg"
                  alt="Pan-seared wild sea bass on ceramic plate"
                  class="h-full w-full object-cover"
                />
              </div>
              <div class="mt-4 text-center">
                <p class="section-eyebrow">Chef's Plate</p>
                <p class="mt-1 font-serif text-xl text-ink-900">Malabar Moilee Sea Bass</p>
                <p class="mt-1 text-xs text-ink-600">Turmeric coconut curry &amp; tempered mustard</p>
              </div>
            </div>

            <div class="card p-4 bg-cream-50/95">
              <div class="aspect-square overflow-hidden rounded-full border-4 border-cream-200 shadow-md mx-auto max-w-[260px]">
                <img
                  src="/images/dish-burrata.jpg"
                  alt="Smoked tandoori paneer tikka"
                  class="h-full w-full object-cover"
                />
              </div>
              <div class="mt-4 text-center">
                <p class="section-eyebrow">Evening Favorite</p>
                <p class="mt-1 font-serif text-xl text-ink-900">Smoked Tandoori Paneer</p>
                <p class="mt-1 text-xs text-ink-600">Kashmiri chilli marinade &amp; hung curd</p>
              </div>
            </div>

            <div class="rounded-2xl bg-olive-700 p-6 text-cream-50 text-center">
              <p class="text-[10px] font-semibold uppercase tracking-[0.24em] text-cream-200">
                Full Selection
              </p>
              <p class="mt-2 font-serif italic text-2xl">
                Drinks, cellar pours &amp; seasonal filters
              </p>
              <a
                routerLink="/app/menu"
                class="mt-4 inline-flex items-center gap-2 rounded-full bg-cream-50 px-5 py-2 text-xs font-semibold text-olive-900 hover:bg-cream-100 transition-colors"
              >
                <span>Open Interactive Menu</span>
                <app-icon name="arrow-right" [size]="14" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Ceramic-Plate Highlights -->
    <section class="py-16 sm:py-20">
      <div class="mx-auto max-w-6xl px-6">
        <div class="flex items-end justify-between gap-4 mb-10">
          <div>
            <p class="section-eyebrow">Curated Highlights</p>
            <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-medium text-ink-900">
              Signature Bistro Plates
            </h2>
          </div>
          <a routerLink="/app/menu" class="btn-secondary text-xs">
            View All Dishes
          </a>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (dish of featuredDishes(); track dish._id) {
            <app-food-card [food]="dish" variant="card" />
          }
        </div>
      </div>
    </section>

    <!-- Course Categories Quick Links -->
    <section class="pb-12">
      <div class="mx-auto max-w-6xl px-6">
        <div class="rounded-3xl border border-cream-300 bg-olive-800 p-8 sm:p-12 text-cream-50 relative overflow-hidden">
          <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div class="max-w-lg">
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-cream-200">
                Explore By Course
              </p>
              <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-medium">
                Craft a complete table at home or reserve yours tonight.
              </h2>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              @for (cat of categoryLinks; track cat.key) {
                <a
                  [routerLink]="['/app/menu']"
                  [queryParams]="{ category: cat.key }"
                  class="rounded-2xl border border-cream-50/20 bg-olive-700/70 px-4 py-3 text-center transition-all hover:bg-cream-50 hover:text-olive-900"
                >
                  <span class="block text-xs font-semibold uppercase tracking-[0.16em]">
                    {{ cat.label }}
                  </span>
                </a>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HomePage {
  readonly restaurantInfo = select(catalogStore, (s) => s.restaurantInfo);
  readonly foods = select(catalogStore, (s) => s.foods);
  readonly tables = select(catalogStore, (s) => s.tables);

  readonly courseSections = COURSE_SECTIONS;

  readonly categoryLinks: { key: FoodCategory; label: string }[] = [
    { key: 'starters', label: 'Starters' },
    { key: 'main', label: 'Mains' },
    { key: 'sides', label: 'Sides' },
    { key: 'desserts', label: 'Desserts' },
    { key: 'beverages', label: 'Drinks' },
  ];

  readonly availableTablesCount = computed(
    () => this.tables().filter((t) => t.status === 'available').length
  );

  readonly featuredDishes = computed(() => {
    const all = this.foods();
    if (all.length <= 3) return all;
    const picks = [
      all.find((f) => f.category === 'starters'),
      all.find((f) => f.category === 'main'),
      all.find((f) => f.category === 'desserts'),
    ].filter((f): f is Food => Boolean(f));
    return picks.length === 3 ? picks : all.slice(0, 3);
  });

  foodsByCategory(cat: FoodCategory): Food[] {
    return this.foods().filter((f) => f.category === cat);
  }
}
