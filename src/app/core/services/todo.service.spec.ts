import { TestBed } from '@angular/core/testing';

import { Todo } from '../models/todo.model';
import { TodoService } from './todo.service';

const STORAGE_KEY = 'angular-todo-app.todos';

describe('TodoService', () => {
  let service: TodoService;

  /** Reads the current list synchronously for concise assertions. */
  function currentTodos(): Todo[] {
    let todos: Todo[] = [];
    service.todos$.subscribe((value) => (todos = value)).unsubscribe();
    return todos;
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TodoService);
  });

  afterEach(() => localStorage.clear());

  it('starts with an empty list when storage is empty', () => {
    expect(currentTodos()).toEqual([]);
  });

  describe('add', () => {
    it('creates a task with a generated id, incomplete state and trimmed values', () => {
      service.add({ title: '  Buy milk  ', description: '  2 litres  ' });

      const todos = currentTodos();
      expect(todos.length).toBe(1);
      expect(todos[0].title).toBe('Buy milk');
      expect(todos[0].description).toBe('2 litres');
      expect(todos[0].completed).toBeFalse();
      expect(todos[0].id).toBeTruthy();
    });

    it('appends new tasks to the end of the list', () => {
      service.add({ title: 'First', description: '' });
      service.add({ title: 'Second', description: '' });

      expect(currentTodos().map((t) => t.title)).toEqual(['First', 'Second']);
    });

    it('persists tasks to localStorage', () => {
      service.add({ title: 'Persisted', description: '' });

      const raw = localStorage.getItem(STORAGE_KEY);
      expect(raw).toContain('Persisted');
    });
  });

  describe('update', () => {
    it('changes the title and description of the matching task only', () => {
      service.add({ title: 'Old', description: 'old' });
      service.add({ title: 'Keep', description: 'keep' });
      const targetId = currentTodos()[0].id;

      service.update(targetId, { title: 'New', description: 'new' });

      const todos = currentTodos();
      expect(todos[0].title).toBe('New');
      expect(todos[0].description).toBe('new');
      expect(todos[1].title).toBe('Keep');
    });
  });

  describe('toggleCompleted', () => {
    it('flips the completed flag of the target task', () => {
      service.add({ title: 'Task', description: '' });
      const id = currentTodos()[0].id;

      service.toggleCompleted(id);
      expect(currentTodos()[0].completed).toBeTrue();

      service.toggleCompleted(id);
      expect(currentTodos()[0].completed).toBeFalse();
    });
  });

  describe('remove', () => {
    it('deletes the target task and leaves the others intact', () => {
      service.add({ title: 'Keep', description: '' });
      service.add({ title: 'Delete me', description: '' });
      const id = currentTodos()[1].id;

      service.remove(id);

      const todos = currentTodos();
      expect(todos.length).toBe(1);
      expect(todos[0].title).toBe('Keep');
    });
  });

  describe('reorder', () => {
    it('re-orders the full list to match the provided id order', () => {
      service.add({ title: 'A', description: '' });
      service.add({ title: 'B', description: '' });
      service.add({ title: 'C', description: '' });
      const [a, b, c] = currentTodos().map((t) => t.id);

      // Move C to the front: C, A, B
      service.reorder([c, a, b]);

      expect(currentTodos().map((t) => t.title)).toEqual(['C', 'A', 'B']);
    });

    it('preserves the position of tasks hidden by a filter', () => {
      service.add({ title: 'A', description: '' }); // index 0 (hidden)
      service.add({ title: 'B', description: '' }); // index 1 (visible)
      service.add({ title: 'C', description: '' }); // index 2 (hidden)
      service.add({ title: 'D', description: '' }); // index 3 (visible)
      const ids = currentTodos().map((t) => t.id);
      const [, b, , d] = ids;

      // Only B and D are visible; swap their order. A and C must not move.
      service.reorder([d, b]);

      expect(currentTodos().map((t) => t.title)).toEqual(['A', 'D', 'C', 'B']);
    });
  });

  describe('persistence across instances', () => {
    it('hydrates state from localStorage on construction', () => {
      service.add({ title: 'Survivor', description: '' });

      // A brand-new service instance should read the persisted list back.
      const rehydrated = new TodoService();
      let todos: Todo[] = [];
      rehydrated.todos$.subscribe((value) => (todos = value)).unsubscribe();

      expect(todos.length).toBe(1);
      expect(todos[0].title).toBe('Survivor');
    });

    it('falls back to an empty list when stored data is corrupt', () => {
      localStorage.setItem(STORAGE_KEY, '{ not valid json');

      const rehydrated = new TodoService();
      let todos: Todo[] = [];
      rehydrated.todos$.subscribe((value) => (todos = value)).unsubscribe();

      expect(todos).toEqual([]);
    });
  });
});
