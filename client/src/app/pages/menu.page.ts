import { Component, computed, effect, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DietaryTag, Food, FoodCategory } from '../core/models';
import { select } from '../core/store-signal';
import { catalogStore } from '../store/catalog.store';
import { FoodCardComponent } from '../components/food-card.component';
import { IconComponent } from '../components/icon.component';

const CATEGORY_TABS: { key: 'all' | FoodCategory; label: string }[] = [
  { key: 'all', label: 'All Courses' },
  { key: 'starters', label: 'Starters' },
  { key: 'main', label: 'Mains' },
  { key: 'sides', label: 'Sides' },
  { key: 'desserts', label: 'Desserts' },
  { key: 'beverages', label: 'Beverages' },
];

const DIETARY_CHIPS: { tag: DietaryTag; label: string }[] = [
  { tag: 'VG', label: 'VG • Vegan' },
  { tag: 'V', label: 'V • Vegetarian' },
  { tag: 'GF', label: 'GF • Gluten-Free' },
];

@Component({
  selector: 'app-menu-page',
  standalone: true,
  imports: [FormsModule, FoodCardComponent, IconComponent],
  template: `
    <section class="mx-auto max-w-6xl px-6 pt-8 pb-12">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-cream-300">
        <div>
          <p class="section-eyebrow">Saffron &amp; Olive</p>
          <h1 class="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink-900">
            Seasonal Menu
          </h1>
          <p class="mt-2 text-sm text-ink-600 max-w-xl">
            Filter by course, dietary preference, or ingredient. Every selection updates your live order basket.
          </p>
        </div>

        <!-- View Mode Toggle -->
        <div class="inline-flex items-center gap-1 rounded-full border border-cream-300 bg-white/80 p-1 self-start">
          <button
            type="button"
            (click)="viewMode.set('editorial')"
            class="rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            [class.bg-olive-700]="viewMode() === 'editorial'"
            [class.text-cream-50]="viewMode() === 'editorial'"
            [class.text-ink-600]="viewMode() !== 'editorial'"
          >
            Editorial Menu
          </button>
          <button
            type="button"
            (click)="viewMode.set('cards')"
            class="rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            [class.bg-olive-700]="viewMode() === 'cards'"
            [class.text-cream-50]="viewMode() === 'cards'"
            [class.text-ink-600]="viewMode() !== 'cards'"
          >
            Plated Gallery
          </button>
        </div>
      </div>

      <!-- Search + Filters -->
      <div class="py-6 space-y-4">
        <div class="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <!-- Search input -->
          <div class="relative flex-1 max-w-md">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              type="search"
              [ngModel]="searchTerm()"
              (ngModelChange)="searchTerm.set($event)"
              placeholder="Search tandoor plates, curries, pulao, desserts..."
              class="field pl-10"
            />
          </div>

          <!-- Dietary filter chips -->
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400 mr-1">
              Dietary:
            </span>
            @for (chip of dietaryChips; track chip.tag) {
              <button
                type="button"
                (click)="toggleDietary(chip.tag)"
                class="rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer"
                [class.bg-olive-700]="activeDietary().includes(chip.tag)"
                [class.text-cream-50]="activeDietary().includes(chip.tag)"
                [class.border-olive-700]="activeDietary().includes(chip.tag)"
                [class.bg-white]="!activeDietary().includes(chip.tag)"
                [class.text-ink-700]="!activeDietary().includes(chip.tag)"
                [class.border-cream-300]="!activeDietary().includes(chip.tag)"
              >
                {{ chip.label }}
              </button>
            }
          </div>
        </div>

        <!-- Course Category Tabs -->
        <div class="flex flex-wrap gap-2">
          @for (tab of categoryTabs; track tab.key) {
            <button
              type="button"
              (click)="activeCategory.set(tab.key)"
              class="rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] transition-all cursor-pointer"
              [class.bg-ink-900]="activeCategory() === tab.key"
              [class.text-cream-50]="activeCategory() === tab.key"
              [class.border-ink-900]="activeCategory() === tab.key"
              [class.bg-white/80]="activeCategory() !== tab.key"
              [class.text-ink-700]="activeCategory() !== tab.key"
              [class.border-cream-300]="activeCategory() !== tab.key"
            >
              {{ tab.label }}
            </button>
          }
        </div>
      </div>

      <!-- Menu Content -->
      @if (loading() && foods().length === 0) {
        <div class="py-16 text-center text-sm text-ink-400">
          Preparing today's seasonal menu...
        </div>
      } @else if (filteredFoods().length === 0) {
        <div class="card p-12 text-center my-6">
          <p class="font-serif text-2xl text-ink-900">No dishes match your filter</p>
          <p class="mt-2 text-sm text-ink-600">
            Try clearing your dietary or course filters to explore the full kitchen selection.
          </p>
          <button type="button" (click)="resetFilters()" class="btn-secondary mt-5 text-xs">
            Reset All Filters
          </button>
        </div>
      } @else if (viewMode() === 'editorial') {
        <div class="space-y-10 mt-2">
          @for (group of groupedFiltered(); track group.key) {
            <div>
              <h2 class="menu-section-heading mb-4">{{ group.label }}</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 rounded-3xl border border-cream-300 bg-white/75 px-6 sm:px-8 py-4 shadow-xs">
                @for (dish of group.items; track dish._id) {
                  <app-food-card [food]="dish" variant="editorial" [showThumbnail]="true" />
                }
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
          @for (dish of filteredFoods(); track dish._id) {
            <app-food-card [food]="dish" variant="card" />
          }
        </div>
      }
    </section>
  `,
})
export class MenuPage {
  readonly category = input<string>();

  readonly foods = select(catalogStore, (s) => s.foods);
  readonly loading = select(catalogStore, (s) => s.loading);

  readonly categoryTabs = CATEGORY_TABS;
  readonly dietaryChips = DIETARY_CHIPS;

  readonly searchTerm = signal<string>('');
  readonly activeCategory = signal<'all' | FoodCategory>('all');
  readonly activeDietary = signal<DietaryTag[]>([]);
  readonly viewMode = signal<'editorial' | 'cards'>('editorial');

  constructor() {
    effect(() => {
      const catParam = this.category();
      if (
        catParam === 'starters' ||
        catParam === 'main' ||
        catParam === 'sides' ||
        catParam === 'desserts' ||
        catParam === 'beverages'
      ) {
        this.activeCategory.set(catParam);
      }
    });
  }

  readonly filteredFoods = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const cat = this.activeCategory();
    const tags = this.activeDietary();

    return this.foods().filter((food) => {
      if (cat !== 'all' && food.category !== cat) return false;
      if (tags.length > 0 && !tags.every((t) => food.dietaryTags?.includes(t))) {
        return false;
      }
      if (query) {
        const matchName = food.name.toLowerCase().includes(query);
        const matchDesc = food.description.toLowerCase().includes(query);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  });

  readonly groupedFiltered = computed(() => {
    const list = this.filteredFoods();
    const order: { key: FoodCategory; label: string }[] = [
      { key: 'starters', label: 'Starters' },
      { key: 'main', label: 'Mains' },
      { key: 'sides', label: 'Sides' },
      { key: 'desserts', label: 'Desserts' },
      { key: 'beverages', label: 'Beverages' },
    ];
    return order
      .map((section) => ({
        ...section,
        items: list.filter((f) => f.category === section.key),
      }))
      .filter((section) => section.items.length > 0);
  });

  toggleDietary(tag: DietaryTag): void {
    const current = this.activeDietary();
    this.activeDietary.set(
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
    );
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.activeCategory.set('all');
    this.activeDietary.set([]);
  }
}
