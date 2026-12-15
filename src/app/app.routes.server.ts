import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'students/:id',
    renderMode: RenderMode.Server,
  },
  // LAB 9: The directory shows LIVE data from Laravel, so it is drawn on the
  // server for every visit. Prerendering would freeze one answer into the
  // build (or, if Laravel is off during the build, freeze an error message).
  { path: '', renderMode: RenderMode.Server },
  // These pages depend on the browser (cookies and storage), so the server
  // does not draw them. The browser does. Explained in a later lab.
  { path: 'login', renderMode: RenderMode.Client },
  { path: 'profile', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
