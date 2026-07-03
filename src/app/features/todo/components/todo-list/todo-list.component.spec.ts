import { CdkDragDrop } from '@angular/cdk/drag-drop';

import { Todo } from '../../../../core/models/todo.model';
import { TodoListComponent } from './todo-list.component';

function makeTodo(id: string): Todo {
  return { id, title: id, description: '', completed: false, createdAt: 0 };
}

/**
 * The reordering logic is pure and free of Angular dependencies, so the class
 * can be exercised directly without rendering the CDK drag-and-drop template.
 */
describe('TodoListComponent', () => {
  let component: TodoListComponent;
  let emitted: string[][];

  beforeEach(() => {
    component = new TodoListComponent();
    component.todos = [makeTodo('a'), makeTodo('b'), makeTodo('c')];
    emitted = [];
    component.reorder.subscribe((ids) => emitted.push(ids));
  });

  it('trackById returns the task id for stable *ngFor rendering', () => {
    expect(component.trackById(0, makeTodo('x'))).toBe('x');
  });

  describe('drag & drop', () => {
    it('emits the new visible order after a drop', () => {
      component.drop({ previousIndex: 0, currentIndex: 2 } as CdkDragDrop<readonly Todo[]>);
      expect(emitted).toEqual([['b', 'c', 'a']]);
    });

    it('does nothing when dropped in the same position', () => {
      component.drop({ previousIndex: 1, currentIndex: 1 } as CdkDragDrop<readonly Todo[]>);
      expect(emitted).toEqual([]);
    });
  });

  describe('keyboard up/down controls', () => {
    it('moveUp swaps a task with the one above it', () => {
      component.moveUp(1); // b moves above a
      expect(emitted).toEqual([['b', 'a', 'c']]);
    });

    it('moveDown swaps a task with the one below it', () => {
      component.moveDown(1); // b moves below c
      expect(emitted).toEqual([['a', 'c', 'b']]);
    });

    it('moveUp on the first task is a no-op', () => {
      component.moveUp(0);
      expect(emitted).toEqual([]);
    });

    it('moveDown on the last task is a no-op', () => {
      component.moveDown(2);
      expect(emitted).toEqual([]);
    });
  });
});
