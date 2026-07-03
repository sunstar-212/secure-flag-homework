import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { AutofocusDirective } from './directives/autofocus.directive';

/**
 * Holds presentation-layer building blocks reused across feature modules
 * (directives, pipes, dumb components).
 *
 * It re-exports the Angular modules its declarations depend on
 * (`CommonModule`, `ReactiveFormsModule`) so that any feature importing
 * `SharedModule` gets `*ngIf`, `*ngFor` and reactive-form bindings for free.
 * SharedModule intentionally contains NO providers/services — those belong to
 * `core/` — which keeps it safe to import into any feature module.
 */
@NgModule({
  declarations: [AutofocusDirective],
  imports: [CommonModule, ReactiveFormsModule],
  exports: [CommonModule, ReactiveFormsModule, AutofocusDirective],
})
export class SharedModule {}
