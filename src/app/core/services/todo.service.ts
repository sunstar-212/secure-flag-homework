import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { Todo, TodoDraft } from '../models/todo.model';

/**
 * Single source of truth for tasks.
 *
 * Design decisions:
 * - `providedIn: 'root'` gives the app one shared, tree-shakable instance.
 * - The list is exposed only as an `Observable` (`todos$`); callers cannot
 *   mutate internal state directly, which keeps data flow one-directional.
 * - This is the ONLY place that touches `localStorage`. Components stay free of
 *   persistence concerns, so the storage strategy can change (e.g. swap for an
 *   HTTP backend) without touching a single component.
 * - Every mutation produces a brand-new array (immutable updates), which plays
 *   nicely with `OnPush` change detection.
 */
@Injectable({ providedIn: 'root' })
export class TodoService {
  private static readonly STORAGE_KEY = 'angular-todo-app.todos';

  private readonly todosSubject = new BehaviorSubject<Todo[]>(this.readFromStorage());

  /** Stream of the current task list; re-emits after every change. */
  readonly todos$: Observable<Todo[]> = this.todosSubject.asObservable();

  /** Creates a new task from user-supplied data and appends it to the list. */
  add(draft: TodoDraft): void {
    const todo: Todo = {
      id: this.createId(),
      title: draft.title.trim(),
      description: draft.description.trim(),
      completed: false,
      createdAt: Date.now(),
    };
    this.commit([...this.snapshot(), todo]);
  }

  /** Updates the title/description of an existing task. */
  update(id: string, changes: TodoDraft): void {
    this.commit(
      this.snapshot().map((todo) =>
        todo.id === id
          ? { ...todo, title: changes.title.trim(), description: changes.description.trim() }
          : todo
      )
    );
  }

  /** Flips the completed state of a task. */
  toggleCompleted(id: string): void {
    this.commit(
      this.snapshot().map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  /** Removes a task from the list. */
  remove(id: string): void {
    this.commit(this.snapshot().filter((todo) => todo.id !== id));
  }

  /**
   * Re-orders the master list to match a new order of the currently *visible*
   * task ids. Tasks not present in `orderedVisibleIds` (i.e. hidden by an active
   * filter) keep their absolute slot, so drag-and-drop reordering stays correct
   * even on the `/active` or `/completed` views.
   */
  reorder(orderedVisibleIds: readonly string[]): void {
    const visible = new Set(orderedVisibleIds);
    const byId = new Map(this.snapshot().map((todo) => [todo.id, todo]));

    let cursor = 0;
    const next = this.snapshot().map((todo) => {
      if (!visible.has(todo.id)) {
        return todo;
      }
      // Fill each visible slot, in document order, with the next reordered id.
      return byId.get(orderedVisibleIds[cursor++]) as Todo;
    });

    this.commit(next);
  }

  /** Current value of the list — kept private so state stays encapsulated. */
  private snapshot(): Todo[] {
    return this.todosSubject.value;
  }

  /** Persists the new list and notifies subscribers. */
  private commit(todos: Todo[]): void {
    this.writeToStorage(todos);
    this.todosSubject.next(todos);
  }

  private createId(): string {
    // `crypto.randomUUID` is available in all evergreen browsers; the fallback
    // keeps the app working in older/embedded environments.
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  private readFromStorage(): Todo[] {
    try {
      const raw = localStorage.getItem(TodoService.STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Todo[]) : [];
    } catch {
      // Corrupt JSON or unavailable storage: start from an empty, valid state.
      return [];
    }
  }

  private writeToStorage(todos: Todo[]): void {
    try {
      localStorage.setItem(TodoService.STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Storage may be unavailable (private mode / quota exceeded).
      // The app keeps working in-memory; we simply skip persistence.
    }
  }
}
