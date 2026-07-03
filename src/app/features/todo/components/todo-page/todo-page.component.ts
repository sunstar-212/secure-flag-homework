import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Todo, TodoDraft, TodoFilter } from '../../../../core/models/todo.model';
import { TodoService } from '../../../../core/services/todo.service';
import { TodoUpdate } from '../todo-item/todo-item.component';

/**
 * Everything the template needs, assembled once per emission. Building a single
 * view-model object keeps the template free of pipes/derivations and means the
 * `async` pipe subscribes only once.
 */
interface TodoPageViewModel {
  todos: Todo[];
  filter: TodoFilter;
  totalCount: number;
  activeCount: number;
  completedCount: number;
}

/**
 * The smart / container component for the feature. It is the only component
 * that knows about the `TodoService` and the router; it wires user events to
 * service methods and derives a filtered view-model from the route.
 *
 * The active filter comes from route `data` (see the routing module), so the
 * URL is the single source of truth for which tasks are shown.
 */
@Component({
  selector: 'app-todo-page',
  templateUrl: './todo-page.component.html',
  styleUrls: ['./todo-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoPageComponent {
  readonly vm$: Observable<TodoPageViewModel>;

  constructor(
    private readonly todoService: TodoService,
    route: ActivatedRoute
  ) {
    const filter$ = route.data.pipe(
      map((data) => (data['filter'] as TodoFilter) ?? 'all')
    );

    this.vm$ = combineLatest([this.todoService.todos$, filter$]).pipe(
      map(([todos, filter]) => this.buildViewModel(todos, filter))
    );
  }

  add(draft: TodoDraft): void {
    this.todoService.add(draft);
  }

  toggle(id: string): void {
    this.todoService.toggleCompleted(id);
  }

  remove(id: string): void {
    this.todoService.remove(id);
  }

  update({ id, changes }: TodoUpdate): void {
    this.todoService.update(id, changes);
  }

  reorder(orderedVisibleIds: string[]): void {
    this.todoService.reorder(orderedVisibleIds);
  }

  private buildViewModel(todos: Todo[], filter: TodoFilter): TodoPageViewModel {
    const activeCount = todos.reduce(
      (count, todo) => (todo.completed ? count : count + 1),
      0
    );

    return {
      todos: this.applyFilter(todos, filter),
      filter,
      totalCount: todos.length,
      activeCount,
      completedCount: todos.length - activeCount,
    };
  }

  private applyFilter(todos: Todo[], filter: TodoFilter): Todo[] {
    switch (filter) {
      case 'active':
        return todos.filter((todo) => !todo.completed);
      case 'completed':
        return todos.filter((todo) => todo.completed);
      case 'all':
        return todos;
    }
  }
}
