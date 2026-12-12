import { Component, computed, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Food } from '../core/models';
import { select } from '../core/store-signal';
import { orderStore } from '../store/order.store';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-food-card',
  standalone: true,
  imports: [CurrencyPipe, IconComponent],
  template: `
    @if (variant() === 'editorial') {
      <article
        class="group flex items-start gap-3.5 py-3.5 border-b border-cream-300/75 last:border-b-0 transition-colors"
      >
        @if (showThumbnail() && food().image) {
          <img
            [src]="food().image"
            [alt]="food().name"
            loading="lazy"
            class="h-14 w-14 shrink-0 rounded-full object-cover border border-cream-300 shadow-xs transition-transform duration-300 group-hover:scale-105"
          />
        }

        <div class="min-w-0 flex-1">
          <div class="flex items-baseline justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <h3 class="font-serif text-lg sm:text-xl font-medium text-ink-900 leading-snug">
                {{ food().name }}
              </h3>
              @for (tag of food().dietaryTags; track tag) {
                <span class="dietary-pill" [title]="dietaryLabel(tag)">{{ tag }}</span>
              }
            </div>
            <span class="shrink-0 font-serif text-lg font-semibold text-ink-900">
              {{ food().price | currency:'INR':'symbol':'1.0-0' }}
            </span>
          </div>

          <p class="mt-1 text-xs sm:text-sm text-ink-600 leading-relaxed">
            {{ food().description }}
          </p>

          <div class="mt-2.5 flex items-center justify-end">
            @if (quantity() === 0) {
              <button
                type="button"
                (click)="add()"
                class="inline-flex items-center gap-1 rounded-full border border-olive-700/35 bg-white/80 px-3 py-1 text-xs font-medium text-olive-800 transition-all hover:bg-olive-700 hover:text-cream-50 hover:border-olive-700 cursor-pointer"
              >
                <app-icon name="plus" [size]="13" />
                <span>Add</span>
              </button>
            } @else {
              <div class="inline-flex items-center gap-1 rounded-full border border-olive-700 bg-olive-700 px-1.5 py-0.5 text-cream-50 shadow-xs">
                <button
                  type="button"
                  (click)="decrement()"
                  class="flex h-5 w-5 items-center justify-center rounded-full hover:bg-olive-800 transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <app-icon name="minus" [size]="12" />
                </button>
                <span class="min-w-5 text-center text-xs font-semibold tabular-nums">
                  {{ quantity() }}
                </span>
                <button
                  type="button"
                  (click)="add()"
                  class="flex h-5 w-5 items-center justify-center rounded-full hover:bg-olive-800 transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <app-icon name="plus" [size]="12" />
                </button>
              </div>
            }
          </div>
        </div>
      </article>
    } @else {
      <article
        class="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-olive-400"
      >
        <div class="relative aspect-[4/3] overflow-hidden bg-cream-100">
          <img
            [src]="food().image || '/images/dish-burrata.jpg'"
            [alt]="food().name"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span class="rounded-full bg-cream-50/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700 backdrop-blur-xs border border-cream-300">
              {{ categoryLabel(food().category) }}
            </span>
          </div>
          @if (food().dietaryTags.length > 0) {
            <div class="absolute top-3 right-3 flex gap-1">
              @for (tag of food().dietaryTags; track tag) {
                <span class="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-cream-50/92 px-1.5 text-[10px] font-semibold text-olive-800 border border-olive-700/40 backdrop-blur-xs">
                  {{ tag }}
                </span>
              }
            </div>
          }
        </div>

        <div class="flex flex-1 flex-col p-5">
          <div class="flex items-baseline justify-between gap-2">
            <h3 class="font-serif text-xl font-medium text-ink-900 leading-snug">
              {{ food().name }}
            </h3>
            <span class="shrink-0 font-serif text-xl font-semibold text-olive-800">
              {{ food().price | currency:'INR':'symbol':'1.0-0' }}
            </span>
          </div>

          <p class="mt-2 flex-1 text-sm text-ink-600 leading-relaxed">
            {{ food().description }}
          </p>

          <div class="mt-4 pt-3 border-t border-cream-200 flex items-center justify-between">
            <span class="text-[11px] uppercase tracking-[0.16em] text-ink-400">
              Fresh to order
            </span>

            @if (quantity() === 0) {
              <button
                type="button"
                (click)="add()"
                class="inline-flex items-center gap-1.5 rounded-full bg-olive-700 px-4 py-1.5 text-xs font-medium text-cream-50 transition-all hover:bg-olive-800 cursor-pointer"
              >
                <app-icon name="plus" [size]="14" />
                <span>Add to Order</span>
              </button>
            } @else {
              <div class="inline-flex items-center gap-2 rounded-full bg-olive-700 px-2 py-1 text-cream-50">
                <button
                  type="button"
                  (click)="decrement()"
                  class="flex h-6 w-6 items-center justify-center rounded-full hover:bg-olive-800 transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <app-icon name="minus" [size]="13" />
                </button>
                <span class="min-w-5 text-center text-xs font-semibold tabular-nums">
                  {{ quantity() }}
                </span>
                <button
                  type="button"
                  (click)="add()"
                  class="flex h-6 w-6 items-center justify-center rounded-full hover:bg-olive-800 transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <app-icon name="plus" [size]="13" />
                </button>
              </div>
            }
          </div>
        </div>
      </article>
    }
  `,
})
export class FoodCardComponent {
  readonly food = input.required<Food>();
  readonly variant = input<'editorial' | 'card'>('card');
  readonly showThumbnail = input<boolean>(true);

  private readonly cartItems = select(orderStore, (s) => s.items);

  readonly quantity = computed(() => {
    const id = this.food()._id;
    return this.cartItems().find((i) => i.food._id === id)?.quantity ?? 0;
  });

  add(): void {
    orderStore.getState().addItem(this.food());
  }

  decrement(): void {
    orderStore.getState().decrementItem(this.food()._id);
  }

  dietaryLabel(tag: string): string {
    if (tag === 'VG') return 'Vegan';
    if (tag === 'V') return 'Vegetarian';
    if (tag === 'GF') return 'Gluten-Free';
    return tag;
  }

  categoryLabel(category: string): string {
    if (category === 'main') return 'Mains';
    return category;
  }
}
