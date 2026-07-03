import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Application shell. Its only job is to host the router outlet; all real work
 * happens inside the lazy-loaded feature. Marked `OnPush` because it has no
 * inputs or mutable state of its own.
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
