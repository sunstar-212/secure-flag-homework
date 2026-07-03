# Angular TODO

A classic TODO application built with **Angular 13** and the **Angular CDK**,
written to demonstrate modern Angular architecture: a layered `core / shared /
features` structure, reactive one-directional data flow, `localStorage`
persistence behind a service, drag-and-drop **and** keyboard-accessible
reordering, route-driven filtering, a custom directive, and unit tests.

The emphasis is on **maintainability and readability** — every line is written to
be explained confidently in a review.

![Screenshot of the TODO app](docs/screenshot.png)

---

## Getting started

```bash
npm install       # install dependencies
npm start         # dev server → http://localhost:4200
npm run build     # production AOT build → dist/
npm test          # unit tests (Karma + Jasmine, opens Chrome)
npm run test:ci   # unit tests once, headless (CI / no display)
```

> Built with Angular 13. Verified to install, build (AOT + `strictTemplates`)
> and test cleanly on **Node 22** as well as Node 14–16. `npm run test:ci` uses a
> headless, no-sandbox Chrome launcher defined in `karma.conf.js`.

---

## How the brief maps to the code

| Requirement | Where it lives |
| --- | --- |
| Add task (title required, optional description) | `TodoFormComponent` → `TodoService.add()` |
| Modify task | Inline edit in `TodoItemComponent`, reusing `TodoFormComponent` |
| Reorder — **drag & drop (CDK)** | `TodoListComponent` (`cdkDropList` / `cdkDrag`) |
| Reorder — **keyboard up/down controls** | `TodoListComponent.moveUp()/moveDown()` (accessibility) |
| Delete task | `TodoItemComponent` → `TodoService.remove()` |
| Mark complete / incomplete | Custom checkbox → `TodoService.toggleCompleted()` |
| Filter: All / Active / Completed | Route `data` → `TodoPageComponent` view-model |
| Persistence in `localStorage` via a service | `TodoService` (auto-saves on every mutation, loads on startup) |
| Angular modules + component architecture | `AppModule`, `SharedModule`, lazy `TodoModule` |
| ≥ 3 components | `TodoPage`, `TodoForm`, `TodoList`, `TodoItem` (4) |
| Custom attribute directive (ElementRef + Renderer2) | `AutofocusDirective` |
| Dependency Injection with services | `TodoService` (`providedIn: 'root'`) injected into the container |
| Change-detection awareness | `OnPush` everywhere, `trackBy`, single view-model, no template logic |
| Routing for shareable filter URLs | `/`, `/active`, `/completed` |
| Validation + feedback | Reactive Forms; required title, inline errors, disabled submit |
| Responsive & accessible UI | Mobile-first CSS, dark mode, keyboard support, ARIA labels |
| Build & run instructions | This section |

---

## Folder structure

The project follows the conventional enterprise Angular split of
`core / shared / features`.

```
src/
├── app/
│   ├── core/                          # App-wide singletons: models & services
│   │   ├── models/todo.model.ts        # Todo, TodoDraft, TodoFilter types
│   │   └── services/
│   │       ├── todo.service.ts         # Single source of truth + persistence
│   │       └── todo.service.spec.ts    # Unit tests
│   │
│   ├── shared/                         # Reusable, provider-free building blocks
│   │   ├── directives/
│   │   │   ├── autofocus.directive.ts  # AutofocusDirective (Renderer2)
│   │   │   └── autofocus.directive.spec.ts
│   │   └── shared.module.ts
│   │
│   ├── features/todo/                  # The TODO feature (lazy-loaded)
│   │   ├── components/
│   │   │   ├── todo-page/              # Smart/container component
│   │   │   ├── todo-form/  (+ spec)    # Reactive form (add + edit)
│   │   │   ├── todo-list/  (+ spec)    # CDK drop list, up/down, trackBy
│   │   │   └── todo-item/              # Presentational row + inline edit
│   │   ├── todo-routing.module.ts      # '', 'active', 'completed'
│   │   └── todo.module.ts
│   │
│   ├── app.component.ts                # Shell (router-outlet only)
│   ├── app-routing.module.ts           # Lazy-loads the feature
│   └── app.module.ts
│
├── environments/                       # environment.ts + environment.prod.ts
├── styles.scss                         # Design tokens + light/dark theme
└── main.ts
```

**Layer rule:** dependencies point inward — `features` may use `shared` and
`core`; `shared` never depends on `features`; `core` depends on neither.

---

## Architectural decisions

1. **`TodoService` is the single source of truth.** State lives in a private
   `BehaviorSubject<Todo[]>` exposed only as a read-only `todos$` stream, so data
   flow stays one-directional and components can never mutate it directly.

2. **Only the service touches `localStorage`.** Persistence is fully
   encapsulated; components have no idea *how* data is stored, so the mechanism
   could be swapped for an HTTP backend by changing one file. Reads are defensive
   — corrupt or unavailable storage degrades gracefully to an empty, valid state.

3. **Smart vs. presentational components.** `TodoPageComponent` (the *container*)
   is the only component that knows about the service and router. `TodoForm`,
   `TodoList` and `TodoItem` receive data via `@Input()` and emit intent via
   `@Output()`, which makes them trivial to test and reuse — `TodoFormComponent`
   is reused for **both** adding and inline editing.

4. **The URL drives the filter.** All three routes render the same
   `TodoPageComponent`; only the `filter` in route `data` differs. The page
   combines `todos$` with the route data, so the URL is the single source of
   truth and deep-linking to `/completed` just works.

5. **Single view-model + `async` pipe.** The container assembles one
   `TodoPageViewModel` (filtered list + counts) per emission, consumed via
   `*ngIf="vm$ | async as vm"`. One subscription, automatic unsubscribe, and
   **no derivations in the template**.

6. **Immutable updates + `OnPush` + `trackBy`.** Every mutation returns new
   arrays/objects, so `OnPush` change detection stays cheap and DOM nodes remain
   stable across renders.

7. **Filter-aware reordering.** Both drag & drop and the up/down buttons emit the
   new order of *visible* ids; `TodoService.reorder()` maps that back onto the
   master list while preserving the absolute position of tasks hidden by a
   filter (covered by a unit test).

---

## Accessibility

- **Keyboard-operable reordering.** CDK drag & drop needs a pointer, so each row
  also has focusable **Move up / Move down** buttons with descriptive ARIA
  labels and boundary-aware disabling.
- **Custom checkbox** keeps a real, focusable `<input type="checkbox">` behind
  the styled control, so keyboard and screen-reader semantics are preserved.
- Visible focus rings, `aria-live` task-count status, labelled form controls and
  validation messages wired via `aria-describedby`.
- Light **and** dark themes via `prefers-color-scheme`.

---

## Testing

Unit tests focus on the areas with real logic:

- **`TodoService`** — CRUD, ordering, filter-aware reorder, persistence and
  corrupt-storage recovery.
- **`TodoFormComponent`** — validation rules, disabled-while-invalid submit,
  emission, reset-after-add, and edit-mode pre-fill.
- **`TodoListComponent`** — drag-drop and keyboard reordering, boundaries,
  `trackBy`.
- **`AutofocusDirective`** — focus behaviour after view init.

```bash
npm run test:ci      # 28 specs, headless
```

---

## Deliberate non-goals

To respect the timebox and avoid over-engineering: no NgRx/global-state library
(a `BehaviorSubject` service is sufficient at this scale), no backend, and no
auth/i18n. The architecture leaves clear seams to add any of them later without
rework.
