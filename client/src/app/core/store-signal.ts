import { DestroyRef, Signal, inject, signal } from '@angular/core';
import { StoreApi } from 'zustand/vanilla';

/**
 * Bridges a vanilla Zustand store to an Angular reactive Signal.
 * Automatically unsubscribes when the injecting component/directive is destroyed.
 */
export function select<T, R>(
  store: StoreApi<T>,
  selector: (state: T) => R
): Signal<R> {
  const destroyRef = inject(DestroyRef);
  const stateSignal = signal<R>(selector(store.getState()));

  const unsubscribe = store.subscribe((state) => {
    const next = selector(state);
    if (!Object.is(stateSignal(), next)) {
      stateSignal.set(next);
    }
  });

  destroyRef.onDestroy(unsubscribe);
  return stateSignal.asReadonly();
}
