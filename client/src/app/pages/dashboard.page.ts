import { Component, OnInit, computed, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Food, FoodCategory, OrderStatus } from '../core/models';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { catalogStore } from '../store/catalog.store';
import { adminStore } from '../store/admin.store';
import { IconComponent } from '../components/icon.component';
import { FoodModalComponent } from '../components/food-modal.component';
import { FoodEditModalComponent } from '../components/food-edit-modal.component';
import { TableModalComponent } from '../components/table-modal.component';
import { ProfileModalComponent } from '../components/profile-modal.component';
import { AdminDockComponent, AdminTab } from '../components/admin-dock.component';

const ORDER_FILTERS: { key: 'all' | OrderStatus; label: string }[] = [
  { key: 'all', label: 'All Orders' },
  { key: 'placed', label: 'New / Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'placed', label: 'Placed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const COURSE_FILTERS: { key: 'all' | FoodCategory; label: string }[] = [
  { key: 'all', label: 'All Courses' },
  { key: 'starters', label: 'Starters' },
  { key: 'main', label: 'Mains' },
  { key: 'sides', label: 'Sides' },
  { key: 'desserts', label: 'Desserts' },
  { key: 'beverages', label: 'Beverages' },
];

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    FormsModule,
    IconComponent,
    FoodModalComponent,
    FoodEditModalComponent,
    TableModalComponent,
    ProfileModalComponent,
    AdminDockComponent,
  ],
  template: `
    <div class="min-h-screen bg-cream-50 text-ink-900 pb-24 md:pb-12">
      <!-- Top Editorial Admin Header -->
      <header class="sticky top-0 z-30 border-b border-cream-300 bg-cream-50/92 backdrop-blur-md">
        <div class="mx-auto max-w-7xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <div class="flex h-10 w-10 items-center justify-center rounded-full bg-olive-700 text-cream-50">
              <app-icon name="chef" [size]="20" />
            </div>
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-[0.24em] text-olive-700">
                Kitchen &amp; Floor Operations
              </p>
              <h1 class="font-serif text-2xl font-medium text-ink-900 leading-none mt-0.5">
                {{ restaurant()?.name || 'Saffron & Olive' }}
              </h1>
            </div>
          </div>

          <!-- Desktop Tab Pills -->
          <nav class="hidden md:flex items-center gap-1 rounded-full border border-cream-300 bg-white/80 p-1">
            <button
              type="button"
              (click)="activeTab.set('orders')"
              class="rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              [class.bg-olive-700]="activeTab() === 'orders'"
              [class.text-cream-50]="activeTab() === 'orders'"
              [class.text-ink-700]="activeTab() !== 'orders'"
            >
              Orders ({{ orders().length }})
            </button>
            <button
              type="button"
              (click)="activeTab.set('menu')"
              class="rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              [class.bg-olive-700]="activeTab() === 'menu'"
              [class.text-cream-50]="activeTab() === 'menu'"
              [class.text-ink-700]="activeTab() !== 'menu'"
            >
              Menu Catalog ({{ foods().length }})
            </button>
            <button
              type="button"
              (click)="activeTab.set('tables')"
              class="rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              [class.bg-olive-700]="activeTab() === 'tables'"
              [class.text-cream-50]="activeTab() === 'tables'"
              [class.text-ink-700]="activeTab() !== 'tables'"
            >
              Tables &amp; Bookings ({{ tables().length }})
            </button>
          </nav>

          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="profileModalOpen.set(true)"
              class="btn-secondary px-3.5 py-1.5 text-xs"
            >
              <app-icon name="settings" [size]="15" />
              <span class="hidden sm:inline">Restaurant Settings</span>
            </button>
            <button
              type="button"
              (click)="logout()"
              class="btn-ghost px-3.5 py-1.5 text-xs"
            >
              <app-icon name="logout" [size]="15" />
              <span class="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-7xl px-6 pt-8 space-y-8">
        <!-- Live Metrics Bar -->
        <section aria-label="Live Restaurant Metrics" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div class="card p-5">
            <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400">Total Tables</p>
            <p class="mt-2 font-serif text-3xl font-semibold text-ink-900">{{ tables().length }}</p>
            <p class="mt-1 text-xs text-ink-600">Across dining floors</p>
          </div>

          <div class="card p-5">
            <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-600">Booked Tables</p>
            <p class="mt-2 font-serif text-3xl font-semibold text-amber-600">{{ bookedTablesCount() }}</p>
            <p class="mt-1 text-xs text-ink-600">Currently reserved</p>
          </div>

          <div class="card p-5">
            <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-sage-600">Available Tables</p>
            <p class="mt-2 font-serif text-3xl font-semibold text-sage-600">{{ availableTablesCount() }}</p>
            <p class="mt-1 text-xs text-ink-600">Ready for guests</p>
          </div>

          <div class="card p-5">
            <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-olive-700">Occupancy</p>
            <p class="mt-2 font-serif text-3xl font-semibold text-olive-800">{{ occupancyPct() }}%</p>
            <div class="mt-2 h-1.5 w-full rounded-full bg-cream-200 overflow-hidden">
              <div
                class="h-full rounded-full bg-olive-700 transition-all duration-500"
                [style.width.%]="occupancyPct()"
              ></div>
            </div>
          </div>

          <div class="card p-5 col-span-2 sm:col-span-1">
            <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-olive-700">Active Orders</p>
            <p class="mt-2 font-serif text-3xl font-semibold text-ink-900">{{ activeOrdersCount() }}</p>
            <p class="mt-1 text-xs text-ink-600">Kitchen queue live</p>
          </div>
        </section>

        <!-- TAB 1: ORDERS MANAGEMENT -->
        @if (activeTab() === 'orders') {
          <section class="space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p class="section-eyebrow">Kitchen Queue</p>
                <h2 class="font-serif text-3xl font-medium text-ink-900">Orders Management</h2>
              </div>

              <div class="flex flex-wrap gap-2">
                @for (f of orderFilters; track f.key) {
                  <button
                    type="button"
                    (click)="orderFilter.set(f.key)"
                    class="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    [class.bg-olive-700]="orderFilter() === f.key"
                    [class.text-cream-50]="orderFilter() === f.key"
                    [class.border-olive-700]="orderFilter() === f.key"
                    [class.bg-white]="orderFilter() !== f.key"
                    [class.text-ink-700]="orderFilter() !== f.key"
                    [class.border-cream-300]="orderFilter() !== f.key"
                  >
                    {{ f.label }}
                  </button>
                }
              </div>
            </div>

            @if (filteredOrders().length === 0) {
              <div class="card p-10 text-center">
                <p class="font-serif text-2xl text-ink-900">No orders in this status</p>
                <p class="mt-1 text-sm text-ink-600">Incoming customer takeaway and delivery orders will appear here.</p>
              </div>
            } @else {
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                @for (order of filteredOrders(); track order._id) {
                  <article class="card p-5 sm:p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-cream-200">
                        <div>
                          <span class="font-mono text-xs font-bold text-olive-800 bg-olive-100 px-2.5 py-0.5 rounded-full">
                            {{ order.orderId }}
                          </span>
                          <h3 class="mt-2 font-serif text-2xl font-medium text-ink-900">
                            {{ order.customerName }}
                          </h3>
                          <p class="text-xs text-ink-600 mt-0.5">
                            {{ order.phone }} • {{ order.createdAt | date:'MMM d, h:mm a' }}
                          </p>
                        </div>

                        <div class="flex items-center gap-2">
                          <select
                            [ngModel]="order.status"
                            (ngModelChange)="changeOrderStatus(order._id, $event)"
                            aria-label="Order status"
                            class="rounded-full border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-medium text-ink-900 focus:border-olive-700 focus:outline-none cursor-pointer"
                          >
                            @for (opt of orderStatusOptions; track opt.value) {
                              <option [value]="opt.value">{{ opt.label }}</option>
                            }
                          </select>

                          <button
                            type="button"
                            (click)="removeOrder(order._id)"
                            class="rounded-full p-2 text-ink-400 hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer"
                            aria-label="Delete order"
                          >
                            <app-icon name="trash" [size]="16" />
                          </button>
                        </div>
                      </div>

                      <div class="mt-3 text-xs text-ink-600 space-y-1">
                        <p><span class="font-semibold text-ink-900">Address:</span> {{ order.address }}</p>
                        @if (order.specialInstructions) {
                          <p class="rounded-xl bg-amber-100/65 px-3 py-2 text-amber-600 font-medium">
                            Note: {{ order.specialInstructions }}
                          </p>
                        }
                      </div>

                      <ul class="mt-4 space-y-1.5 border-t border-cream-200 pt-3 text-sm">
                        @for (item of order.items; track item.name) {
                          <li class="flex justify-between text-ink-700">
                            <span>{{ item.quantity }}× {{ item.name }}</span>
                            <span class="font-medium text-ink-900">
                              {{ item.price * item.quantity | currency:'INR':'symbol':'1.0-0' }}
                            </span>
                          </li>
                        }
                      </ul>
                    </div>

                    <div class="flex items-center justify-between border-t border-cream-300 pt-3">
                      <span
                        class="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                        [class.bg-amber-100]="order.status === 'placed' || order.status === 'preparing'"
                        [class.text-amber-600]="order.status === 'placed' || order.status === 'preparing'"
                        [class.bg-olive-100]="order.status === 'out_for_delivery'"
                        [class.text-olive-800]="order.status === 'out_for_delivery'"
                        [class.bg-sage-100]="order.status === 'delivered'"
                        [class.text-sage-600]="order.status === 'delivered'"
                        [class.bg-rose-100]="order.status === 'cancelled'"
                        [class.text-rose-600]="order.status === 'cancelled'"
                      >
                        {{ formatStatus(order.status) }}
                      </span>
                      <span class="font-serif text-2xl font-semibold text-ink-900">
                        {{ order.totalAmount | currency:'INR':'symbol':'1.0-0' }}
                      </span>
                    </div>
                  </article>
                }
              </div>
            }
          </section>
        }

        <!-- TAB 2: MENU CATALOG MANAGEMENT -->
        @if (activeTab() === 'menu') {
          <section class="space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p class="section-eyebrow">Seasonal Carte</p>
                <h2 class="font-serif text-3xl font-medium text-ink-900">Menu Catalog</h2>
              </div>

              <button type="button" (click)="foodModalOpen.set(true)" class="btn-primary text-xs">
                <app-icon name="plus" [size]="16" />
                <span>Add New Dish</span>
              </button>
            </div>

            <div class="flex flex-wrap gap-2">
              @for (cf of courseFilters; track cf.key) {
                <button
                  type="button"
                  (click)="courseFilter.set(cf.key)"
                  class="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                  [class.bg-ink-900]="courseFilter() === cf.key"
                  [class.text-cream-50]="courseFilter() === cf.key"
                  [class.border-ink-900]="courseFilter() === cf.key"
                  [class.bg-white]="courseFilter() !== cf.key"
                  [class.text-ink-700]="courseFilter() !== cf.key"
                  [class.border-cream-300]="courseFilter() !== cf.key"
                >
                  {{ cf.label }}
                </button>
              }
            </div>

            <div class="card overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-cream-300 bg-cream-100/80 text-[11px] uppercase tracking-[0.16em] text-ink-600">
                    <tr>
                      <th class="px-5 py-3.5 font-semibold">Dish</th>
                      <th class="px-5 py-3.5 font-semibold">Course</th>
                      <th class="px-5 py-3.5 font-semibold">Dietary</th>
                      <th class="px-5 py-3.5 font-semibold">Price</th>
                      <th class="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-cream-200">
                    @for (dish of filteredFoods(); track dish._id) {
                      <tr class="hover:bg-cream-100/40 transition-colors">
                        <td class="px-5 py-4">
                          <div class="flex items-center gap-3.5">
                            <img
                              [src]="dish.image || '/images/dish-burrata.jpg'"
                              [alt]="dish.name"
                              class="h-12 w-12 rounded-xl object-cover border border-cream-300 shrink-0"
                            />
                            <div class="min-w-0 max-w-md">
                              <p class="font-serif text-lg font-medium text-ink-900">{{ dish.name }}</p>
                              <p class="truncate text-xs text-ink-600">{{ dish.description }}</p>
                            </div>
                          </div>
                        </td>
                        <td class="px-5 py-4">
                          <span [class]="categoryBadgeClass(dish.category)">
                            {{ dish.category === 'main' ? 'Mains' : dish.category }}
                          </span>
                        </td>
                        <td class="px-5 py-4">
                          <div class="flex gap-1">
                            @for (tag of dish.dietaryTags; track tag) {
                              <span class="dietary-pill">{{ tag }}</span>
                            }
                            @if (!dish.dietaryTags || dish.dietaryTags.length === 0) {
                              <span class="text-xs text-ink-400">—</span>
                            }
                          </div>
                        </td>
                        <td class="px-5 py-4 font-serif text-lg font-semibold text-ink-900">
                          {{ dish.price | currency:'INR':'symbol':'1.0-0' }}
                        </td>
                        <td class="px-5 py-4 text-right">
                          <div class="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              (click)="editingFood.set(dish)"
                              class="rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 hover:border-olive-700 hover:text-olive-800 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              (click)="removeFood(dish._id)"
                              class="rounded-full p-2 text-ink-400 hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer"
                              aria-label="Delete dish"
                            >
                              <app-icon name="trash" [size]="16" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        }

        <!-- TAB 3: TABLES & RESERVATIONS -->
        @if (activeTab() === 'tables') {
          <section class="space-y-8">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p class="section-eyebrow">Floor Management</p>
                <h2 class="font-serif text-3xl font-medium text-ink-900">Dining Tables</h2>
              </div>

              <button type="button" (click)="tableModalOpen.set(true)" class="btn-primary text-xs">
                <app-icon name="plus" [size]="16" />
                <span>Add Dining Table</span>
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              @for (table of tables(); track table._id) {
                <div class="card overflow-hidden flex flex-col">
                  <div class="relative aspect-[16/9] bg-cream-100">
                    <img
                      [src]="table.image || '/images/table-banquette.jpg'"
                      [alt]="'Table ' + table.tableNumber"
                      class="h-full w-full object-cover"
                    />
                    <span class="absolute top-3 left-3 rounded-full bg-cream-50/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-900">
                      Floor {{ table.floor }}
                    </span>
                    <span
                      class="absolute top-3 right-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                      [class.bg-sage-100]="table.status === 'available'"
                      [class.text-sage-600]="table.status === 'available'"
                      [class.bg-amber-100]="table.status === 'reserved'"
                      [class.text-amber-600]="table.status === 'reserved'"
                    >
                      {{ table.status }}
                    </span>
                  </div>
                  <div class="p-4 flex items-center justify-between">
                    <div>
                      <p class="font-serif text-xl font-medium text-ink-900">
                        Table #{{ table.tableNumber }}
                      </p>
                      <p class="text-xs text-ink-600">Capacity: {{ table.capacity }} guests</p>
                    </div>
                    <button
                      type="button"
                      (click)="removeTable(table._id)"
                      class="rounded-full p-2 text-ink-400 hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer"
                      aria-label="Delete table"
                    >
                      <app-icon name="trash" [size]="16" />
                    </button>
                  </div>
                </div>
              }
            </div>

            <!-- Live Reservations Table -->
            <div class="space-y-4">
              <div>
                <p class="section-eyebrow">Guest Ledger</p>
                <h3 class="font-serif text-2xl font-medium text-ink-900">Customer Reservations</h3>
              </div>

              <div class="card overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-sm">
                    <thead class="border-b border-cream-300 bg-cream-100/80 text-[11px] uppercase tracking-[0.16em] text-ink-600">
                      <tr>
                        <th class="px-5 py-3.5 font-semibold">Guest</th>
                        <th class="px-5 py-3.5 font-semibold">Table</th>
                        <th class="px-5 py-3.5 font-semibold">Date</th>
                        <th class="px-5 py-3.5 font-semibold">Time</th>
                        <th class="px-5 py-3.5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-cream-200">
                      @for (res of reservations(); track res._id) {
                        <tr>
                          <td class="px-5 py-3.5">
                            <p class="font-medium text-ink-900">{{ guestName(res) }}</p>
                            <p class="text-xs text-ink-400">{{ guestEmail(res) }}</p>
                          </td>
                          <td class="px-5 py-3.5 text-ink-700">
                            Table #{{ res.table?.tableNumber ?? '—' }} (Floor {{ res.table?.floor ?? 1 }})
                          </td>
                          <td class="px-5 py-3.5 text-ink-700">
                            {{ res.date | date:'MMM d, y' }}
                          </td>
                          <td class="px-5 py-3.5 text-ink-700">{{ res.time }}</td>
                          <td class="px-5 py-3.5">
                            <span
                              class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
                              [class.bg-sage-100]="res.status === 'confirmed'"
                              [class.text-sage-600]="res.status === 'confirmed'"
                              [class.bg-amber-100]="res.status === 'pending'"
                              [class.text-amber-600]="res.status === 'pending'"
                              [class.bg-rose-100]="res.status === 'cancelled'"
                              [class.text-rose-600]="res.status === 'cancelled'"
                            >
                              {{ res.status }}
                            </span>
                          </td>
                        </tr>
                      }
                      @if (reservations().length === 0) {
                        <tr>
                          <td colspan="5" class="px-5 py-8 text-center text-sm text-ink-400">
                            No reservations logged yet.
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        }
      </main>

      <!-- Modals & Mobile Admin Dock -->
      <app-food-modal [open]="foodModalOpen()" (closed)="foodModalOpen.set(false)" />
      <app-food-edit-modal [food]="editingFood()" (closed)="editingFood.set(null)" />
      <app-table-modal [open]="tableModalOpen()" (closed)="tableModalOpen.set(false)" />
      <app-profile-modal [open]="profileModalOpen()" (closed)="profileModalOpen.set(false)" />
      <app-admin-dock [activeTab]="activeTab()" (tabChange)="activeTab.set($event)" />
    </div>
  `,
})
export class DashboardPage implements OnInit {
  readonly restaurant = select(authStore, (s) => s.restaurant);
  readonly foods = select(catalogStore, (s) => s.foods);
  readonly tables = select(catalogStore, (s) => s.tables);
  readonly orders = select(adminStore, (s) => s.orders);
  readonly reservations = select(adminStore, (s) => s.reservations);

  readonly activeTab = signal<AdminTab>('orders');
  readonly orderFilter = signal<'all' | OrderStatus>('all');
  readonly courseFilter = signal<'all' | FoodCategory>('all');

  readonly foodModalOpen = signal<boolean>(false);
  readonly editingFood = signal<Food | null>(null);
  readonly tableModalOpen = signal<boolean>(false);
  readonly profileModalOpen = signal<boolean>(false);

  readonly orderFilters = ORDER_FILTERS;
  readonly orderStatusOptions = ORDER_STATUS_OPTIONS;
  readonly courseFilters = COURSE_FILTERS;

  readonly bookedTablesCount = computed(
    () => this.tables().filter((t) => t.status === 'reserved').length
  );
  readonly availableTablesCount = computed(
    () => this.tables().filter((t) => t.status === 'available').length
  );
  readonly occupancyPct = computed(() => {
    const total = this.tables().length;
    if (total === 0) return 0;
    return Math.round((this.bookedTablesCount() / total) * 100);
  });
  readonly activeOrdersCount = computed(
    () =>
      this.orders().filter(
        (o) => o.status !== 'delivered' && o.status !== 'cancelled'
      ).length
  );

  readonly filteredOrders = computed(() => {
    const filter = this.orderFilter();
    return filter === 'all'
      ? this.orders()
      : this.orders().filter((o) => o.status === filter);
  });

  readonly filteredFoods = computed(() => {
    const filter = this.courseFilter();
    return filter === 'all'
      ? this.foods()
      : this.foods().filter((f) => f.category === filter);
  });

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    void adminStore.getState().fetchAdminData();
  }

  async changeOrderStatus(id: string, status: OrderStatus): Promise<void> {
    await adminStore.getState().updateOrderStatus(id, status);
  }

  async removeOrder(id: string): Promise<void> {
    await adminStore.getState().deleteOrder(id);
  }

  async removeFood(id: string): Promise<void> {
    await adminStore.getState().deleteFood(id);
  }

  async removeTable(id: string): Promise<void> {
    await adminStore.getState().deleteTable(id);
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }

  categoryBadgeClass(category: FoodCategory): string {
    const base =
      'inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider';
    switch (category) {
      case 'starters':
        return `${base} bg-olive-100 text-olive-800`;
      case 'main':
        return `${base} bg-amber-100 text-amber-600`;
      case 'sides':
        return `${base} bg-cream-200 text-ink-700`;
      case 'desserts':
        return `${base} bg-rose-100 text-rose-600`;
      case 'beverages':
        return `${base} bg-sage-100 text-sage-600`;
      default:
        return `${base} bg-cream-200 text-ink-700`;
    }
  }

  guestName(res: { user: unknown }): string {
    if (res.user && typeof res.user === 'object' && 'name' in res.user) {
      return String((res.user as { name: string }).name);
    }
    return 'Guest';
  }

  guestEmail(res: { user: unknown }): string {
    if (res.user && typeof res.user === 'object' && 'email' in res.user) {
      return String((res.user as { email: string }).email);
    }
    return '';
  }

  async logout(): Promise<void> {
    await authStore.getState().logoutRestaurant();
    await this.router.navigate(['/restaurant/login']);
  }
}
