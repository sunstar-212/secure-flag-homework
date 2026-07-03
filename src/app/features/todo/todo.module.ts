import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { TodoFormComponent } from './components/todo-form/todo-form.component';
import { TodoItemComponent } from './components/todo-item/todo-item.component';
import { TodoListComponent } from './components/todo-list/todo-list.component';
import { TodoPageComponent } from './components/todo-page/todo-page.component';
import { TodoRoutingModule } from './todo-routing.module';

/**
 * Feature module for the TODO domain. It bundles the four feature components
 * and their dependencies. `SharedModule` provides `CommonModule`,
 * `ReactiveFormsModule` and the `AutofocusDirective`; `RouterModule` provides
 * the `routerLink` directives used by the filter navigation.
 */
@NgModule({
  declarations: [
    TodoPageComponent,
    TodoFormComponent,
    TodoListComponent,
    TodoItemComponent,
  ],
  imports: [SharedModule, DragDropModule, RouterModule, TodoRoutingModule],
})
export class TodoModule {}
