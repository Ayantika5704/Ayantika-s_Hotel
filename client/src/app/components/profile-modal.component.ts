import { Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { select } from '../core/store-signal';
import { authStore } from '../store/auth.store';
import { adminStore } from '../store/admin.store';
import { ModalShellComponent } from './modal-shell.component';
import { FilePickerComponent } from './file-picker.component';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-profile-modal',
  standalone: true,
  imports: [FormsModule, ModalShellComponent, FilePickerComponent, IconComponent],
  template: `
    <app-modal-shell
      [open]="open()"
      title="Restaurant Brand & Hours"
      eyebrow="Establishment Settings"
      (closed)="closed.emit()"
    >
      <form (ngSubmit)="submit()" class="space-y-4">
        <div>
          <label class="field-label" for="rest-name">Restaurant Name</label>
          <input id="rest-name" name="name" [(ngModel)]="name" required class="field" />
        </div>

        <div>
          <label class="field-label" for="rest-address">Street Address</label>
          <input id="rest-address" name="address" [(ngModel)]="address" class="field" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="field-label" for="rest-phone">Phone</label>
            <input id="rest-phone" name="phone" [(ngModel)]="phone" class="field" />
          </div>
          <div>
            <label class="field-label" for="rest-open">Opening Time</label>
            <input id="rest-open" name="opening_Time" [(ngModel)]="openingTime" class="field" />
          </div>
          <div>
            <label class="field-label" for="rest-close">Closing Time</label>
            <input id="rest-close" name="closing_Time" [(ngModel)]="closingTime" class="field" />
          </div>
        </div>

        <div>
          <label class="field-label" for="rest-desc">Editorial Description</label>
          <textarea
            id="rest-desc"
            name="description"
            rows="3"
            [(ngModel)]="description"
            class="field"
          ></textarea>
        </div>

        <app-file-picker
          label="Cover Photograph"
          [currentImageUrl]="currentImage()"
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
            <app-icon name="check" [size]="16" />
            <span>{{ mutating() ? 'Saving...' : 'Update Brand Details' }}</span>
          </button>
        </div>
      </form>
    </app-modal-shell>
  `,
})
export class ProfileModalComponent {
  readonly open = input.required<boolean>();
  readonly closed = output<void>();

  readonly restaurant = select(authStore, (s) => s.restaurant);
  readonly mutating = select(adminStore, (s) => s.mutating);

  name = '';
  address = '';
  phone = '';
  openingTime = '';
  closingTime = '';
  description = '';
  selectedFile: File | null = null;

  readonly currentImage = signal<string>('');
  readonly localError = signal<string>('');

  constructor() {
    effect(() => {
      const r = this.restaurant();
      if (r && this.open()) {
        this.name = r.name || '';
        this.address = r.address || '';
        this.phone = r.phone || '';
        this.openingTime = r.opening_Time || '';
        this.closingTime = r.closing_Time || '';
        this.description = r.description || '';
        this.currentImage.set(r.image || '');
        this.selectedFile = null;
        this.localError.set('');
      }
    });
  }

  async submit(): Promise<void> {
    if (!this.name.trim()) {
      this.localError.set('Restaurant name is required.');
      return;
    }

    this.localError.set('');
    const fd = new FormData();
    fd.append('name', this.name.trim());
    fd.append('address', this.address.trim());
    fd.append('phone', this.phone.trim());
    fd.append('opening_Time', this.openingTime.trim());
    fd.append('closing_Time', this.closingTime.trim());
    fd.append('description', this.description.trim());
    if (this.selectedFile) {
      fd.append('image', this.selectedFile);
    }

    try {
      await adminStore.getState().updateProfile(fd);
      this.closed.emit();
    } catch (err: unknown) {
      this.localError.set(err instanceof Error ? err.message : 'Failed to update profile.');
    }
  }
}
