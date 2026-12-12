import { Component, input, output, signal } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-file-picker',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div>
      <label class="field-label">{{ label() }}</label>
      <label
        class="group relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-cream-300 bg-white/60 p-4 text-center transition-colors hover:border-olive-600 hover:bg-white cursor-pointer"
      >
        <input
          type="file"
          accept="image/*"
          class="sr-only"
          (change)="onFileSelected($event)"
        />

        @if (previewUrl() || currentImageUrl()) {
          <div class="flex w-full items-center gap-4 text-left">
            <img
              [src]="previewUrl() || currentImageUrl()"
              alt="Selected preview"
              class="h-16 w-16 rounded-xl object-cover border border-cream-300 shrink-0"
            />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-ink-900">
                {{ fileName() || 'Current photograph' }}
              </p>
              <p class="mt-0.5 text-xs text-olive-700 group-hover:underline">
                Click to replace image (PNG, JPG up to 5MB)
              </p>
            </div>
          </div>
        } @else {
          <div class="flex flex-col items-center py-3">
            <div class="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-olive-100 text-olive-700">
              <app-icon name="upload" [size]="18" />
            </div>
            <p class="text-sm font-medium text-ink-900">Upload seasonal photograph</p>
            <p class="mt-0.5 text-xs text-ink-400">PNG, JPG, WEBP up to 5MB</p>
          </div>
        }
      </label>
    </div>
  `,
})
export class FilePickerComponent {
  readonly label = input<string>('Dish Photograph');
  readonly currentImageUrl = input<string>('');
  readonly fileSelected = output<File | null>();

  readonly previewUrl = signal<string>('');
  readonly fileName = signal<string>('');

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0] || null;
    if (!file) return;

    this.fileName.set(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl.set(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
    this.fileSelected.emit(file);
  }
}
