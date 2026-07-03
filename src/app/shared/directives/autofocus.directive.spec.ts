import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutofocusDirective } from './autofocus.directive';

@Component({
  template: `<input type="text" appAutofocus /><input type="text" id="other" />`,
})
class HostComponent {}

describe('AutofocusDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HostComponent, AutofocusDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    // Focus only takes effect for elements attached to the document.
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    document.body.removeChild(fixture.nativeElement);
  });

  it('moves focus to the host element after the view initialises', () => {
    fixture.detectChanges(); // triggers ngAfterViewInit

    const focused = fixture.nativeElement.querySelector('input[appAutofocus]');
    expect(document.activeElement).toBe(focused);
  });

  it('does not steal focus from unrelated inputs', () => {
    fixture.detectChanges();

    const other = fixture.nativeElement.querySelector('#other');
    expect(document.activeElement).not.toBe(other);
  });
});
