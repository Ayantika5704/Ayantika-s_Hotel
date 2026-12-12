import { Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DietaryTag, Food, FoodCategory } from '../core/models';
import { select } from '../core/store-signal';
import { adminStore } from '../store/admin.store';
import { ModalShellComponent } from './modal-shell.component';
import { FilePickerComponent } from './file-picker.component';
import { IconComponent } from './icon.component';

const CATEGORIES: { value: FoodCategory; label: string }[] = [
  { value: 'starters', label: 'Starters' },
  { value: 'main', label: 'Mains' },
  { value: 'sides', label: 'Sides' },
  { value: 'desserts', label: 'Desserts' },
  { value: 'beverages', label: 'Beverages' },
];

const DIETARY_OPTIONS: { tag: DietaryTag; label: string }[] = [
  { tag: 'V', label: 'Vegetarian (V)' },
  { tag: 'VG', label: 'Vegan (VG)' },
  { tag: 'GF', label: 'Gluten-Free (GF)' },
];

@Component({
  selector: 'app-food-edit-modal',
  standalone: true,
  imports: [FormsModule, ModalShellComponent, FilePickerComponent, IconComponent],
  template: `
    <app-modal-shell
      [open]="!!food()"
      title="Edit Seasonal Dish"
      eyebrow="Menu Curation"
      (closed)="closed.emit()"
    >
      @if (food(); as dish) {
        <form (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="field-label" for="edit-food-name">Dish Name</label>
            <input
              id="edit-food-name"
              name="name"
              [(ngModel)]="name"
              required
              class="field"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="field-label" for="edit-food-category">Course Category</label>
              <select id="edit-food-category" name="category" [(ngModel)]="category" class="field">
                @for (c of categories; track c.value) {
                  <option [value]="c.value">{{ c.label }}</option>
                }
              </select>
            </div>
            <div>
              <label class="field-label" for="edit-food-price">Price (INR ₹)</label>
              <input
                id="edit-food-price"
                type="number"
                name="price"
                min="0"
                step="0.5"
                [(ngModel)]="price"
                required
                class="field"
              />
            </div>
          </div>

          <div>
            <span class="field-label">Dietary Markers</span>
            <div class="flex flex-wrap gap-2">
              @for (opt of dietaryOptions; track opt.tag) {
                <button
                  type="button"
                  (click)="toggleTag(opt.tag)"
                  class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                  [class.bg-olive-700]="selectedTags().includes(opt.tag)"
                  [class.text-cream-50]="selectedTags().includes(opt.tag)"
                  [class.border-olive-700]="selectedTags().includes(opt.tag)"
                  [class.bg-white]="!selectedTags().includes(opt.tag)"
                  [class.text-ink-900]="!selectedTags().includes(opt.tag)"
                  [class.border-cream-300]="!selectedTags().includes(opt.tag)"
                >
                  <span class="font-semibold">{{ opt.tag }}</span>
                  <span>{{ opt.label }}</span>
                </button>
              }
            </div>
          </div>

          <div>
            <label class="field-label" for="edit-food-description">Ingredient Description</label>
            <textarea
              id="edit-food-description"
              name="description"
              rows="3"
              [(ngModel)]="description"
              required
              class="field"
            ></textarea>
          </div>

          <app-file-picker
            label="Replace Dish Photograph"
            [currentImageUrl]="dish.image"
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
              <span>{{ mutating() ? 'Saving...' : 'Save Changes' }}</span>
            </button>
          </div>
        </form>
      }
    </app-modal-shell>
  `,
})
export class FoodEditModalComponent {
  readonly food = input<Food | null>(null);
  readonly closed = output<void>();

  readonly categories = CATEGORIES;
  readonly dietaryOptions = DIETARY_OPTIONS;
  readonly mutating = select(adminStore, (s) => s.mutating);

  name = '';
  category: FoodCategory = 'starters';
  price = 0;
  description = '';
  selectedFile: File | null = null;

  readonly selectedTags = signal<DietaryTag[]>([]);
  readonly localError = signal<string>('');

  constructor() {
    effect(() => {
      const dish = this.food();
      if (dish) {
        this.name = dish.name;
        this.category = dish.category;
        this.price = dish.price;
        this.description = dish.description;
        this.selectedTags.set([...(dish.dietaryTags || [])]);
        this.selectedFile = null;
        this.localError.set('');
      }
    });
  }

  toggleTag(tag: DietaryTag): void {
    const current = this.selectedTags();
    this.selectedTags.set(
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
    );
  }

  async submit(): Promise<void> {
    const dish = this.food();
    if (!dish) return;

    this.localError.set('');
    const fd = new FormData();
    fd.append('name', this.name.trim());
    fd.append('description', this.description.trim());
    fd.append('category', this.category);
    fd.append('price', String(this.price));
    fd.append('dietaryTags', JSON.stringify(this.selectedTags()));
    if (this.selectedFile) {
      fd.append('image', this.selectedFile);
    }

    try {
      await adminStore.getState().updateFood(dish._id, fd);
      this.closed.emit();
    } catch (err: unknown) {
      this.localError.set(err instanceof Error ? err.message : 'Unable to update dish.');
    }
  }
}
