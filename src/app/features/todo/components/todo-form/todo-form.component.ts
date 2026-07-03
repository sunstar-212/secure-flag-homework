import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Todo, TodoDraft } from '../../../../core/models/todo.model';

/**
 * A presentational reactive form used both to CREATE a task (on the page) and
 * to EDIT one (inline, inside a todo item). It owns validation but no business
 * logic — it simply emits a validated `TodoDraft` and lets the parent decide
 * what to do with it. This keeps the component reusable and easy to test.
 */
@Component({
  selector: 'app-todo-form',
  templateUrl: './todo-form.component.html',
  styleUrls: ['./todo-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoFormComponent implements OnInit, OnChanges {
  /** When supplied, the form starts in "edit" mode pre-filled with this task. */
  @Input() todo: Todo | null = null;
  @Input() submitLabel = 'Add task';
  @Input() showCancel = false;

  @Output() readonly formSubmit = new EventEmitter<TodoDraft>();
  @Output() readonly cancelled = new EventEmitter<void>();

  readonly titleMaxLength = 120;
  readonly descriptionMaxLength = 500;

  form!: FormGroup;

  constructor(private readonly formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.formBuilder.group({
      title: [
        '',
        [Validators.required, Validators.maxLength(this.titleMaxLength)],
      ],
      description: ['', [Validators.maxLength(this.descriptionMaxLength)]],
    });
    this.patchFromInput();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Re-fill the form if the bound task changes after init (edit mode).
    if (changes['todo'] && this.form) {
      this.patchFromInput();
    }
  }

  get title(): AbstractControl {
    return this.form.controls['title'];
  }

  get description(): AbstractControl {
    return this.form.controls['description'];
  }

  submit(): void {
    if (this.form.invalid) {
      // Reveal any pristine-but-invalid controls so messages become visible.
      this.form.markAllAsTouched();
      return;
    }

    const draft: TodoDraft = {
      title: this.title.value as string,
      description: this.description.value as string,
    };
    this.formSubmit.emit(draft);

    // Clear the form only when adding; edit mode is closed by the parent.
    if (!this.todo) {
      this.form.reset({ title: '', description: '' });
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }

  private patchFromInput(): void {
    this.form.reset({
      title: this.todo?.title ?? '',
      description: this.todo?.description ?? '',
    });
  }
}
