import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TodoPageComponent } from './components/todo-page/todo-page.component';

/**
 * All three routes render the SAME container component; only the `filter`
 * supplied via route `data` differs. This makes the URL the single source of
 * truth for which tasks are displayed and avoids duplicating the page shell.
 */
const routes: Routes = [
  { path: '', component: TodoPageComponent, data: { filter: 'all' } },
  { path: 'active', component: TodoPageComponent, data: { filter: 'active' } },
  { path: 'completed', component: TodoPageComponent, data: { filter: 'completed' } },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TodoRoutingModule {}
