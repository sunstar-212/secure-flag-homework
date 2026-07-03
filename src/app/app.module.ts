import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

/**
 * Root module. Kept deliberately thin: it bootstraps the shell and wires up
 * routing. All task functionality lives in the lazy-loaded `TodoModule`, and
 * `TodoService` registers itself via `providedIn: 'root'`, so no providers are
 * declared here.
 */
@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, AppRoutingModule],
  bootstrap: [AppComponent],
})
export class AppModule {}
