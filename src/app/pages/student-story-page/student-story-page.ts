/* =====================================================================
   FILE: pages/student-story-page/student-story-page.ts
   WHAT: The page behind /students/:id. Shows one student.
   WHY:  The student comes from the NgRx store (selectStudentById), so
         opening a profile from the directory needs no new request, and
         the directory keeps its list and filters when you come back.
   ===================================================================== */
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { StudentsActions } from '../../store/students.actions';
import { selectError, selectLoading, selectStudentById } from '../../store/students.selectors';

@Component({
  selector: 'app-student-story-page',
  imports: [RouterLink],
  templateUrl: './student-story-page.html',
  styleUrl: './student-story-page.css',
})
export class StudentStoryPage implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);

  // STEP 1: Read the :id from the URL. Route params are text, so turn it into a number.
  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  // STEP 2: Read the student and the loading/error state from the store.
  protected readonly student = this.store.selectSignal(selectStudentById(this.id));
  protected readonly loading = this.store.selectSignal(selectLoading);
  protected readonly errorMessage = this.store.selectSignal(selectError);

  ngOnInit(): void {
    // STEP 3: If the visitor opened /students/3 directly, the store is empty.
    // Page Opened loads the list. If it is already loaded, nothing happens.
    this.store.dispatch(StudentsActions.pageOpened());
  }
}

