import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

import { Todo } from '../../../../core/models/todo.model';
import { TodoUpdate } from '../todo-item/todo-item.component';

/**
 * Renders the ordered list of tasks and owns the reordering interaction.
 *
 * Two complementary ways to reorder are provided:
 *  - **Drag & drop** (Angular CDK) — natural for mouse/touch.
 *  - **Up/Down buttons** — keyboard- and screen-reader-accessible, since CDK
 *    drag & drop is not operable without a pointer. This is a deliberate
 *    accessibility enhancement, not duplicated logic: both paths compute the
 *    new *visible* order and emit it through the same `reorder` output, leaving
 *    the parent/service to reconcile it with the master list.
 */
@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.component.html',
  styleUrls: ['./todo-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoListComponent {
  @Input() todos: readonly Todo[] = [];

  @Output() readonly toggle = new EventEmitter<string>();
  @Output() readonly remove = new EventEmitter<string>();
  @Output() readonly update = new EventEmitter<TodoUpdate>();
  @Output() readonly reorder = new EventEmitter<string[]>();

  /**
   * `trackBy` keeps DOM nodes stable across re-renders (identity by id), which
   * avoids rebuilding every row on each emission and preserves element state.
   */
  trackById(_index: number, todo: Todo): string {
    return todo.id;
  }

  /** Handles a completed drag-and-drop gesture. */
  drop(event: CdkDragDrop<readonly Todo[]>): void {
    this.moveTo(event.previousIndex, event.currentIndex);
  }

  /** Moves the task at `index` one position towards the start of the list. */
  moveUp(index: number): void {
    this.moveTo(index, index - 1);
  }

  /** Moves the task at `index` one position towards the end of the list. */
  moveDown(index: number): void {
    this.moveTo(index, index + 1);
  }

  private moveTo(from: number, to: number): void {
    if (from === to || to < 0 || to >= this.todos.length) {
      return;
    }
    // Reorder a copy of the ids — never mutate the @Input array directly.
    const ids = this.todos.map((todo) => todo.id);
    moveItemInArray(ids, from, to);
    this.reorder.emit(ids);
  }
}
