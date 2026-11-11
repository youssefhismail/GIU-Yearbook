/* =====================================================================
   FILE: src/app/store/students.effects.ts
   WHAT: Handles side effects (calling StudentService) for the store.
   ===================================================================== */
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { StudentService } from '../services/student.service';
import { StudentsActions } from './students.actions';
import { selectAllStudents } from './students.selectors';

@Injectable()
export class StudentsEffects {
  private readonly actions$ = inject(Actions);
  private readonly studentService = inject(StudentService);
  private readonly store = inject(Store);

  loadStudents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StudentsActions.pageOpened),
      withLatestFrom(this.store.select(selectAllStudents)),
      filter(([, students]) => students.length === 0),
      switchMap(() =>
        this.studentService.getStudents().pipe(
          map((students) => StudentsActions.loadSuccess({ students })),
          catchError(() =>
            of(
              StudentsActions.loadFailure({
                error: 'We could not load the students. Please try again.',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}

