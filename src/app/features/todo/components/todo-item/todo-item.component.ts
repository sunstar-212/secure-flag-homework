import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

import { Todo, TodoDraft } from '../../../../core/models/todo.model';

/** Payload emitted when a task's fields are edited. */
export interface TodoUpdate {
  id: string;
  changes: TodoDraft;
}

/**
 * Renders a single task and hosts its inline edit form. It is a "dumb"
 * component: it holds only local view state (`editing`) and forwards user
 * intent to its parent through outputs. It never talks to the service.
 */
@Component({
  selector: 'app-todo-item',
  templateUrl: './todo-item.component.html',
  styleUrls: ['./todo-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoItemComponent {
  @Input() todo!: Todo;

  @Output() readonly toggle = new EventEmitter<string>();
  @Output() readonly remove = new EventEmitter<string>();
  @Output() readonly update = new EventEmitter<TodoUpdate>();

  editing = false;

  startEdit(): void {
    this.editing = true;
  }

  cancelEdit(): void {
    this.editing = false;
  }

  onToggle(): void {
    this.toggle.emit(this.todo.id);
  }

  onRemove(): void {
    this.remove.emit(this.todo.id);
  }

  onSave(changes: TodoDraft): void {
    this.update.emit({ id: this.todo.id, changes });
    this.editing = false;
  }
}
