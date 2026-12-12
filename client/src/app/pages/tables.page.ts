import { Component, OnInit, computed, signal } from '@angular/core';
import { Table } from '../core/models';
import { select } from '../core/store-signal';
import { catalogStore } from '../store/catalog.store';
import { reservationStore } from '../store/reservation.store';
import { TableCardComponent } from '../components/table-card.component';
import { BookingModalComponent } from '../components/booking-modal.component';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'app-tables-page',
  standalone: true,
  imports: [TableCardComponent, BookingModalComponent, IconComponent],
  template: `
    <section class="mx-auto max-w-6xl px-6 pt-8 pb-14">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-cream-300">
        <div>
          <p class="section-eyebrow">Dining Room &amp; Terrace</p>
          <h1 class="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink-900">
            Reserve Your Table
          </h1>
          <p class="mt-2 text-sm text-ink-600 max-w-xl">
            Select an available table across our sunlit ground floor or mezzanine terrace to choose your seating time.
          </p>
        </div>

        <div class="flex items-center gap-3 text-xs">
          <span class="rounded-full border border-sage-600/25 bg-sage-100 px-3.5 py-1.5 font-medium text-sage-600">
            {{ availableCount() }} Available
          </span>
          <span class="rounded-full border border-amber-600/25 bg-amber-100 px-3.5 py-1.5 font-medium text-amber-600">
            {{ reservedCount() }} Reserved
          </span>
        </div>
      </div>

      @if (bookingSuccess()) {
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage-600/30 bg-sage-100/80 px-5 py-4 text-sm text-sage-600">
          <div class="flex items-center gap-2.5">
            <app-icon name="check" [size]="18" />
            <span class="font-medium">
              Your table reservation is confirmed! View or manage it anytime in My Bookings.
            </span>
          </div>
          <button
            type="button"
            (click)="openBookings()"
            class="rounded-full bg-sage-600 px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            View My Bookings
          </button>
        </div>
      }

      @if (loading() && tables().length === 0) {
        <div class="py-16 text-center text-sm text-ink-400">
          Loading dining floor plan...
        </div>
      } @else if (floors().length === 0) {
        <div class="card p-12 text-center mt-8">
          <p class="font-serif text-2xl text-ink-900">No tables configured yet</p>
          <p class="mt-2 text-sm text-ink-600">Please check back shortly for dining room availability.</p>
        </div>
      } @else {
        <div class="space-y-12 mt-8">
          @for (group of floors(); track group.floor) {
            <div>
              <h2 class="menu-section-heading mb-6">
                Floor {{ group.floor }} • {{ group.floor === 1 ? 'Verandah & Courtyard' : 'Mezzanine & Private Alcoves' }}
              </h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (table of group.tables; track table._id) {
                  <app-table-card
                    [table]="table"
                    (reserve)="selectedTable.set($event)"
                  />
                }
              </div>
            </div>
          }
        </div>
      }

      <app-booking-modal
        [table]="selectedTable()"
        (closed)="selectedTable.set(null)"
        (booked)="onBooked()"
      />
    </section>
  `,
})
export class TablesPage implements OnInit {
  readonly tables = select(catalogStore, (s) => s.tables);
  readonly loading = select(catalogStore, (s) => s.loading);

  readonly selectedTable = signal<Table | null>(null);
  readonly bookingSuccess = signal<boolean>(false);

  readonly availableCount = computed(
    () => this.tables().filter((t) => t.status === 'available').length
  );
  readonly reservedCount = computed(
    () => this.tables().filter((t) => t.status === 'reserved').length
  );

  readonly floors = computed(() => {
    const map = new Map<number, Table[]>();
    for (const t of this.tables()) {
      const list = map.get(t.floor) || [];
      list.push(t);
      map.set(t.floor, list);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([floor, list]) => ({
        floor,
        tables: [...list].sort((a, b) => a.tableNumber - b.tableNumber),
      }));
  });

  ngOnInit(): void {
    void catalogStore.getState().fetchTables();
  }

  onBooked(): void {
    this.bookingSuccess.set(true);
  }

  openBookings(): void {
    void reservationStore.getState().fetchUserReservations();
    reservationStore.getState().setDrawerOpen(true);
  }
}
