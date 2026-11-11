/* =====================================================================
   FILE: src/app/guards/unsaved-changes.guard.ts
   WHAT: A function the router runs BEFORE it LEAVES a page.
   WHY:  A student who typed a story and clicks a link by mistake would
         lose the text. The guard asks first.
   ===================================================================== */
import { CanDeactivateFn } from '@angular/router';

/** Any page that wants this guard must have this method. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  // Nothing unsaved: leave. Otherwise let the student decide.
  !component.hasUnsavedChanges() ||
  confirm('You have unsaved changes. Leave this page and lose them?');

