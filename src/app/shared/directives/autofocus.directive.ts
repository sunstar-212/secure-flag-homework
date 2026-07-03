import { AfterViewInit, Directive, ElementRef, Renderer2 } from '@angular/core';

/**
 * Moves keyboard focus to the host element once it has been rendered.
 *
 * Usage: `<input appAutofocus>`
 *
 * Focus is applied through `Renderer2` rather than by touching the DOM node
 * directly. Going through the renderer keeps the directive decoupled from the
 * platform (it would also work under server-side rendering / web workers, where
 * direct DOM access is unavailable) and is the pattern recommended by the
 * Angular team for DOM interaction.
 */
@Directive({
  selector: '[appAutofocus]',
})
export class AutofocusDirective implements AfterViewInit {
  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2
  ) {}

  ngAfterViewInit(): void {
    // `selectRootElement` returns the element via the renderer abstraction.
    // The second argument (`preserveContent = true`) prevents Angular from
    // clearing the element's content when it is resolved.
    const element = this.renderer.selectRootElement(
      this.elementRef.nativeElement,
      true
    );
    element.focus();
  }
}
