import { Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-modal-shell',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink-900/45 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        (click)="onBackdropClick($event)"
      >
        <div
          class="relative w-full max-h-[90vh] overflow-y-auto rounded-3xl border border-cream-300 bg-cream-50 shadow-[0_24px_60px_-15px_rgba(29,32,27,0.3)]"
          [class]="maxWidthClass()"
          (click)="$event.stopPropagation()"
        >
          <div class="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-cream-300 bg-cream-50/95 px-6 py-5 backdrop-blur-xs">
            <div>
              @if (eyebrow()) {
                <p class="section-eyebrow mb-1">{{ eyebrow() }}</p>
              }
              <h2 class="font-serif text-2xl sm:text-3xl font-medium text-ink-900">
                {{ title() }}
              </h2>
            </div>
            <button
              type="button"
              (click)="closed.emit()"
              class="rounded-full p-2 text-ink-600 hover:bg-cream-200 hover:text-ink-900 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <app-icon name="close" [size]="20" />
            </button>
          </div>

          <div class="p-6">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class ModalShellComponent {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly eyebrow = input<string>('');
  readonly maxWidthClass = input<string>('max-w-lg');
  readonly closed = output<void>();

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
