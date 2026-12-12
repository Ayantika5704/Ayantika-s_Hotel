import { Component, OnInit, computed, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { orderStore } from '../store/order.store';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'app-order-page',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink, IconComponent],
  template: `
    <section class="mx-auto max-w-6xl px-6 pt-8 pb-16">
      <div class="pb-8 border-b border-cream-300 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="section-eyebrow">Takeaway &amp; Delivery</p>
          <h1 class="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink-900">
            Your Order
          </h1>
        </div>
        <a routerLink="/app/menu" class="btn-secondary text-xs self-start">
          <app-icon name="arrow-left" [size]="14" />
          <span>Continue Browsing Menu</span>
        </a>
      </div>

      @if (lastOrder(); as confirmed) {
        <!-- Confirmation Screen -->
        <div class="mx-auto max-w-2xl mt-10 card p-8 sm:p-10 text-center">
          <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sage-100 text-sage-600 border border-sage-600/25">
            <app-icon name="check" [size]="28" />
          </div>
          <p class="section-eyebrow">Kitchen Ticket Received</p>
          <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-medium text-ink-900">
            Thank you, {{ confirmed.customerName }}
          </h2>
          <p class="mt-2 text-sm text-ink-600">
            Our kitchen has received your order and will begin preparing your dishes fresh.
          </p>

          <div class="my-6 inline-flex items-center gap-3 rounded-full border border-olive-700/30 bg-olive-50 px-5 py-2">
            <span class="text-xs uppercase tracking-[0.18em] text-ink-600">Order Reference</span>
            <span class="font-mono text-sm font-bold text-olive-800">{{ confirmed.orderId }}</span>
          </div>

          <div class="mt-4 rounded-2xl border border-cream-300 bg-cream-50 p-5 text-left space-y-3">
            <div class="flex justify-between text-xs text-ink-600">
              <span>Delivering to</span>
              <span class="font-medium text-ink-900 text-right">{{ confirmed.address }}</span>
            </div>
            <div class="border-t border-cream-300 pt-3 space-y-2">
              @for (item of confirmed.items; track item.name) {
                <div class="flex justify-between text-sm">
                  <span class="text-ink-700">{{ item.quantity }}× {{ item.name }}</span>
                  <span class="font-medium text-ink-900">
                    {{ item.price * item.quantity | currency:'INR':'symbol':'1.0-0' }}
                  </span>
                </div>
              }
            </div>
            <div class="border-t border-cream-300 pt-3 flex justify-between font-serif text-xl font-semibold text-ink-900">
              <span>Total</span>
              <span>{{ confirmed.totalAmount | currency:'INR':'symbol':'1.0-0' }}</span>
            </div>
          </div>

          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" (click)="startAnother()" class="btn-primary">
              Start Another Order
            </button>
            <a routerLink="/app" class="btn-secondary">
              Return Home
            </a>
          </div>
        </div>
      } @else if (items().length === 0) {
        <div class="mx-auto max-w-xl mt-12 card p-12 text-center">
          <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-olive-100 text-olive-700">
            <app-icon name="bag" [size]="24" />
          </div>
          <h2 class="font-serif text-3xl text-ink-900">Your basket is empty</h2>
          <p class="mt-2 text-sm text-ink-600">
            Browse our seasonal starters, hearth mains, and artisanal desserts to begin your order.
          </p>
          <a routerLink="/app/menu" class="btn-primary mt-6">
            Explore Seasonal Menu
          </a>
        </div>
      } @else {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
          <!-- Cart Items -->
          <div class="lg:col-span-7 space-y-4">
            <div class="card divide-y divide-cream-300/80 overflow-hidden">
              @for (item of items(); track item.food._id) {
                <div class="flex items-center gap-4 p-4 sm:p-5">
                  <img
                    [src]="item.food.image || '/images/dish-burrata.jpg'"
                    [alt]="item.food.name"
                    class="h-18 w-18 rounded-2xl object-cover border border-cream-300 shrink-0"
                  />
                  <div class="min-w-0 flex-1">
                    <h3 class="font-serif text-xl font-medium text-ink-900 truncate">
                      {{ item.food.name }}
                    </h3>
                    <p class="text-xs text-ink-600 mt-0.5">
                      {{ item.food.price | currency:'INR':'symbol':'1.0-0' }} each
                    </p>
                  </div>

                  <div class="flex items-center gap-2">
                    <div class="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-2 py-1">
                      <button
                        type="button"
                        (click)="decrement(item.food._id)"
                        class="flex h-6 w-6 items-center justify-center rounded-full hover:bg-cream-200 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <app-icon name="minus" [size]="13" />
                      </button>
                      <span class="min-w-5 text-center text-xs font-semibold tabular-nums">
                        {{ item.quantity }}
                      </span>
                      <button
                        type="button"
                        (click)="increment(item.food)"
                        class="flex h-6 w-6 items-center justify-center rounded-full hover:bg-cream-200 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <app-icon name="plus" [size]="13" />
                      </button>
                    </div>

                    <button
                      type="button"
                      (click)="remove(item.food._id)"
                      class="rounded-full p-2 text-ink-400 hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer"
                      aria-label="Remove item"
                    >
                      <app-icon name="trash" [size]="16" />
                    </button>
                  </div>
                </div>
              }
            </div>

            <!-- Totals Box -->
            <div class="card p-5 space-y-2.5">
              <div class="flex justify-between text-sm text-ink-600">
                <span>Subtotal ({{ totalCount() }} items)</span>
                <span>{{ subtotal() | currency:'INR':'symbol':'1.0-0' }}</span>
              </div>
              <div class="flex justify-between text-sm text-ink-600">
                <span>Bistro Courier Packaging</span>
                <span class="text-sage-600 font-medium">Complimentary</span>
              </div>
              <div class="border-t border-cream-300 pt-3 flex justify-between font-serif text-2xl font-semibold text-ink-900">
                <span>Total Due</span>
                <span>{{ subtotal() | currency:'INR':'symbol':'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <!-- Delivery Checkout Form -->
          <div class="lg:col-span-5">
            <div class="card p-6 sm:p-7">
              <p class="section-eyebrow">Delivery Details</p>
              <h2 class="mt-1 font-serif text-2xl font-medium text-ink-900">
                Where shall we send supper?
              </h2>

              <form (ngSubmit)="submitOrder()" class="mt-5 space-y-4">
                <div>
                  <label class="field-label" for="order-name">Full Name</label>
                  <input
                    id="order-name"
                    name="customerName"
                    [(ngModel)]="customerName"
                    required
                    placeholder="Ananya Chatterjee"
                    class="field"
                  />
                </div>

                <div>
                  <label class="field-label" for="order-phone">Mobile Number (+91)</label>
                  <div class="relative flex items-center">
                    <span class="pointer-events-none absolute left-3.5 text-sm font-semibold text-olive-800">
                      +91
                    </span>
                    <input
                      id="order-phone"
                      name="phone"
                      type="tel"
                      [(ngModel)]="phone"
                      required
                      placeholder="98300 41289"
                      class="field pl-12"
                    />
                  </div>
                  <p class="mt-1 text-[11px] text-ink-400">10-digit Indian mobile number</p>
                </div>

                <div>
                  <label class="field-label" for="order-address">Delivery Address</label>
                  <textarea
                    id="order-address"
                    name="address"
                    rows="2"
                    [(ngModel)]="address"
                    required
                    placeholder="Flat / House No., Street, Locality, City & PIN Code"
                    class="field"
                  ></textarea>
                </div>

                <div>
                  <label class="field-label" for="order-notes">Special Instructions (Optional)</label>
                  <textarea
                    id="order-notes"
                    name="specialInstructions"
                    rows="2"
                    [(ngModel)]="specialInstructions"
                    placeholder="Allergies, gate code, or cutlery preference..."
                    class="field"
                  ></textarea>
                </div>

                @if (localError() || storeError()) {
                  <div class="flex items-center gap-2 rounded-xl border border-rose-600/30 bg-rose-100/70 px-3.5 py-2.5 text-xs text-rose-600">
                    <app-icon name="alert" [size]="16" />
                    <span>{{ localError() || storeError() }}</span>
                  </div>
                }

                <button
                  type="submit"
                  [disabled]="submitting()"
                  class="btn-primary w-full py-3"
                >
                  <app-icon name="check" [size]="17" />
                  <span>
                    {{ submitting() ? 'Submitting to Kitchen...' : 'Place Order • ' + (subtotal() | currency:'INR':'symbol':'1.0-0') }}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      }
    </section>
  `,
})
export class OrderPage implements OnInit {
  readonly items = select(orderStore, (s) => s.items);
  readonly lastOrder = select(orderStore, (s) => s.lastOrder);
  readonly submitting = select(orderStore, (s) => s.submitting);
  readonly storeError = select(orderStore, (s) => s.error);

  customerName = '';
  phone = '';
  address = '';
  specialInstructions = '';
  readonly localError = signal<string>('');

  readonly totalCount = computed(() =>
    this.items().reduce((sum, i) => sum + i.quantity, 0)
  );
  readonly subtotal = computed(() =>
    this.items().reduce((sum, i) => sum + i.food.price * i.quantity, 0)
  );

  ngOnInit(): void {
    const user = authStore.getState().user;
    if (user && !this.customerName) {
      this.customerName = user.name;
    }
  }

  increment(food: Parameters<ReturnType<typeof orderStore.getState>['addItem']>[0]): void {
    orderStore.getState().addItem(food);
  }

  decrement(foodId: string): void {
    orderStore.getState().decrementItem(foodId);
  }

  remove(foodId: string): void {
    orderStore.getState().removeItem(foodId);
  }

  startAnother(): void {
    orderStore.getState().clearLastOrder();
  }

  async submitOrder(): Promise<void> {
    if (!this.customerName.trim() || !this.phone.trim() || !this.address.trim()) {
      this.localError.set('Please fill in your name, mobile number, and delivery address.');
      return;
    }

    const rawDigits = this.phone.replace(/\D/g, '');
    const tenDigits =
      rawDigits.length === 12 && rawDigits.startsWith('91')
        ? rawDigits.slice(2)
        : rawDigits;
    if (tenDigits.length !== 10) {
      this.localError.set('Please enter a valid 10-digit Indian mobile number (+91).');
      return;
    }

    const formattedPhone = `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;
    this.localError.set('');
    try {
      await orderStore.getState().placeOrder({
        customerName: this.customerName.trim(),
        phone: formattedPhone,
        address: this.address.trim(),
        specialInstructions: this.specialInstructions.trim(),
      });
    } catch {
      // Handled by storeError
    }
  }
}
