import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { select } from '../core/store-signal';
import { adminStore } from '../store/admin.store';
import { ModalShellComponent } from './modal-shell.component';
import { FilePickerComponent } from './file-picker.component';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-table-modal',
  standalone: true,
  imports: [FormsModule, ModalShellComponent, FilePickerComponent, IconComponent],
  template: `
    <app-modal-shell
      [open]="open()"
      title="Add Dining Table"
      eyebrow="Floor Plan"
      (closed)="closed.emit()"
    >
      <form (ngSubmit)="submit()" class="space-y-4">
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="field-label" for="table-number">Table #</label>
            <input
              id="table-number"
              type="number"
              name="tableNumber"
              min="1"
              [(ngModel)]="tableNumber"
              required
              class="field"
            />
          </div>
          <div>
            <label class="field-label" for="table-capacity">Seats</label>
            <input
              id="table-capacity"
              type="number"
              name="capacity"
              min="1"
              [(ngModel)]="capacity"
              required
              class="field"
            />
          </div>
          <div>
            <label class="field-label" for="table-floor">Floor</label>
            <input
              id="table-floor"
              type="number"
              name="floor"
              min="1"
              [(ngModel)]="floor"
              required
              class="field"
            />
          </div>
        </div>

        <app-file-picker
          label="Table Photograph"
          (fileSelected)="selectedFile = $event"
        />

        @if (localError()) {
          <div class="flex items-center gap-2 rounded-xl border border-rose-600/30 bg-rose-100/70 px-3.5 py-2.5 text-xs text-rose-600">
            <app-icon name="alert" [size]="16" />
            <span>{{ localError() }}</span>
          </div>
        }

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" (click)="closed.emit()" class="btn-secondary">Cancel</button>
          <button type="submit" [disabled]="mutating()" class="btn-primary">
            <app-icon name="plus" [size]="16" />
            <span>{{ mutating() ? 'Adding...' : 'Create Table' }}</span>
          </button>
        </div>
      </form>
    </app-modal-shell>
  `,
})
export class TableModalComponent {
  readonly open = input.required<boolean>();
  readonly closed = output<void>();

  readonly mutating = select(adminStore, (s) => s.mutating);

  tableNumber = 7;
  capacity = 4;
  floor = 1;
  selectedFile: File | null = null;
  readonly localError = signal<string>('');

  async submit(): Promise<void> {
    this.localError.set('');
    const fd = new FormData();
    fd.append('tableNumber', String(this.tableNumber));
    fd.append('capacity', String(this.capacity));
    fd.append('floor', String(this.floor));
    if (this.selectedFile) {
      fd.append('image', this.selectedFile);
    }

    try {
      await adminStore.getState().createTable(fd);
      this.tableNumber += 1;
      this.selectedFile = null;
      this.closed.emit();
    } catch (err: unknown) {
      this.localError.set(err instanceof Error ? err.message : 'Unable to create table.');
    }
  }
}
