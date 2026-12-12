import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Table } from '../core/models';
import { select } from '../core/store-signal';
import { reservationStore } from '../store/reservation.store';
import { ModalShellComponent } from './modal-shell.component';
import { IconComponent } from './icon.component';

const TIME_SLOTS = [
  '12:30 PM',
  '02:00 PM',
  '07:00 PM',
  '08:30 PM',
  '09:30 PM',
  '10:30 PM',
];

function defaultTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

@Component({
  selector: 'app-booking-modal',
  standalone: true,
  imports: [FormsModule, ModalShellComponent, IconComponent],
  template: `
    <app-modal-shell
      [open]="!!table()"
      [title]="'Reserve Table ' + (table()?.tableNumber || '')"
      eyebrow="Table Reservation"
      (closed)="closed.emit()"
    >
      @if (table(); as t) {
        <div class="mb-5 flex items-center gap-4 rounded-2xl border border-cream-300 bg-white/75 p-3.5">
          <img
            [src]="t.image || '/images/table-banquette.jpg'"
            [alt]="'Table ' + t.tableNumber"
            class="h-16 w-20 rounded-xl object-cover border border-cream-300"
          />
          <div>
            <p class="font-serif text-xl font-medium text-ink-900">
              Table #{{ t.tableNumber }} • Floor {{ t.floor }}
            </p>
            <p class="text-xs text-ink-600 mt-0.5">
              Intimate seating for up to {{ t.capacity }} guests
            </p>
          </div>
        </div>

        <form (ngSubmit)="submit()" class="space-y-5">
          <div>
            <label class="field-label" for="booking-date">Select Date</label>
            <input
              id="booking-date"
              type="date"
              name="date"
              [min]="minDate"
              [(ngModel)]="selectedDate"
              required
              class="field"
            />
          </div>

          <div>
            <span class="field-label">Select Seating Time</span>
            <div class="grid grid-cols-3 gap-2">
              @for (slot of timeSlots; track slot) {
                <button
                  type="button"
                  (click)="selectedTime.set(slot)"
                  class="rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer"
                  [class.bg-olive-700]="selectedTime() === slot"
                  [class.text-cream-50]="selectedTime() === slot"
                  [class.border-olive-700]="selectedTime() === slot"
                  [class.bg-white]="selectedTime() !== slot"
                  [class.text-ink-900]="selectedTime() !== slot"
                  [class.border-cream-300]="selectedTime() !== slot"
                >
                  {{ slot }}
                </button>
              }
            </div>
          </div>

          @if (localError() || storeError()) {
            <div class="flex items-center gap-2 rounded-xl border border-rose-600/30 bg-rose-100/70 px-3.5 py-2.5 text-xs text-rose-600">
              <app-icon name="alert" [size]="16" />
              <span>{{ localError() || storeError() }}</span>
            </div>
          }

          <div class="flex items-center justify-end gap-3 pt-2">
            <button type="button" (click)="closed.emit()" class="btn-secondary">
              Cancel
            </button>
            <button type="submit" [disabled]="submitting()" class="btn-primary">
              <app-icon name="check" [size]="16" />
              <span>{{ submitting() ? 'Confirming...' : 'Confirm Reservation' }}</span>
            </button>
          </div>
        </form>
      }
    </app-modal-shell>
  `,
})
export class BookingModalComponent {
  readonly table = input<Table | null>(null);
  readonly closed = output<void>();
  readonly booked = output<void>();

  readonly timeSlots = TIME_SLOTS;
  readonly minDate = new Date().toISOString().split('T')[0];

  selectedDate = defaultTomorrowDate();
  readonly selectedTime = signal<string>('08:30 PM');
  readonly localError = signal<string>('');

  readonly submitting = select(reservationStore, (s) => s.submitting);
  readonly storeError = select(reservationStore, (s) => s.error);

  async submit(): Promise<void> {
    const current = this.table();
    if (!current) return;
    if (!this.selectedDate || !this.selectedTime()) {
      this.localError.set('Please select both a date and a seating time.');
      return;
    }

    this.localError.set('');
    try {
      await reservationStore
        .getState()
        .createReservation(current._id, this.selectedDate, this.selectedTime());
      this.booked.emit();
      this.closed.emit();
    } catch {
      // Handled by storeError
    }
  }
}
