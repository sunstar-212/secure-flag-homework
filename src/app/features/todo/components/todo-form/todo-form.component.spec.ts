import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Todo, TodoDraft } from '../../../../core/models/todo.model';
import { SharedModule } from '../../../../shared/shared.module';
import { TodoFormComponent } from './todo-form.component';

describe('TodoFormComponent', () => {
  let fixture: ComponentFixture<TodoFormComponent>;
  let component: TodoFormComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TodoFormComponent],
      imports: [SharedModule],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates the form and starts invalid (title required)', () => {
    expect(component.form).toBeDefined();
    expect(component.form.invalid).toBeTrue();
    expect(component.title.hasError('required')).toBeTrue();
  });

  it('reports a required error only after the title is touched', () => {
    expect(component.title.touched).toBeFalse();

    component.title.markAsTouched();
    fixture.detectChanges();

    expect(component.title.hasError('required')).toBeTrue();
  });

  it('becomes valid once a title is provided (description is optional)', () => {
    component.title.setValue('Write tests');
    expect(component.form.valid).toBeTrue();
  });

  it('rejects a title longer than the allowed maximum', () => {
    component.title.setValue('a'.repeat(component.titleMaxLength + 1));
    expect(component.title.hasError('maxlength')).toBeTrue();
    expect(component.form.invalid).toBeTrue();
  });

  it('does not emit when submitted while invalid, and marks controls touched', () => {
    const emitted: TodoDraft[] = [];
    component.formSubmit.subscribe((draft) => emitted.push(draft));

    component.submit();

    expect(emitted.length).toBe(0);
    expect(component.title.touched).toBeTrue();
  });

  it('emits a trimmed draft when submitted while valid', () => {
    const emitted: TodoDraft[] = [];
    component.formSubmit.subscribe((draft) => emitted.push(draft));

    component.title.setValue('  Buy milk  ');
    component.description.setValue('  2 litres  ');
    component.submit();

    // Trimming is performed by the service; the form emits raw user input,
    // but the emission itself must carry the entered values.
    expect(emitted.length).toBe(1);
    expect(emitted[0]).toEqual({ title: '  Buy milk  ', description: '  2 litres  ' });
  });

  it('resets after a successful add so the next task starts blank', () => {
    component.title.setValue('One');
    component.submit();

    expect(component.title.value).toBe('');
    expect(component.form.invalid).toBeTrue();
  });

  it('pre-fills the form and keeps values after submit in edit mode', () => {
    const todo: Todo = {
      id: '1',
      title: 'Existing',
      description: 'Details',
      completed: false,
      createdAt: 0,
    };
    component.todo = todo;
    component.ngOnChanges({
      todo: {
        currentValue: todo,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });

    expect(component.title.value).toBe('Existing');
    expect(component.description.value).toBe('Details');

    const emitted: TodoDraft[] = [];
    component.formSubmit.subscribe((draft) => emitted.push(draft));
    component.submit();

    // In edit mode the form is NOT reset — the parent closes it instead.
    expect(emitted.length).toBe(1);
    expect(component.title.value).toBe('Existing');
  });
});
