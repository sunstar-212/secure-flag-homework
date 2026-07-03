/**
 * A single task in the application.
 *
 * `id` and `createdAt` are immutable once a task is created — marking them
 * `readonly` makes accidental mutation a compile-time error and communicates
 * intent to future maintainers.
 */
export interface Todo {
  readonly id: string;
  title: string;
  description: string;
  completed: boolean;
  readonly createdAt: number;
}

/**
 * The subset of task data supplied by the user through the form.
 * The service is responsible for enriching a draft with `id`, `createdAt`
 * and the initial `completed` state, so those concerns never leak into the UI.
 */
export interface TodoDraft {
  title: string;
  description: string;
}

/**
 * The three views the application supports. Modelled as a string-literal union
 * (rather than an enum) so route data can supply the value directly and
 * TypeScript still guarantees exhaustiveness in `switch` statements.
 */
export type TodoFilter = 'all' | 'active' | 'completed';
