import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

/**
 * Root routing. The TODO feature is lazy-loaded so the app shell stays small
 * and the feature could be split into its own bundle as the app grows.
 * An empty-path match delegates the '', '/active' and '/completed' routes to
 * the feature's own routing module.
 */
const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/todo/todo.module').then((m) => m.TodoModule),
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
