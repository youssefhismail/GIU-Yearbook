/* =====================================================================
   FILE: src/app/store/students.actions.ts
   WHAT: Events that can happen to the students state.
   ===================================================================== */
import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Student } from '../models/student.model';

export type SortMode = 'featured' | 'name';

export const StudentsActions = createActionGroup({
  source: 'Students',
  events: {
    'Page Opened': emptyProps(),
    'Load Success': props<{ students: Student[] }>(),
    'Load Failure': props<{ error: string }>(),
    'Search Changed': props<{ searchText: string }>(),
    'Faculty Changed': props<{ faculty: string }>(),
    'Sort Changed': props<{ sortBy: SortMode }>(),
  },
});

