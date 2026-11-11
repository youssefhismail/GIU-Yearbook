/* =====================================================================
   FILE: pages/students-page/students-page.ts
   WHAT: The landing page: title, filters and the grid of student cards.
   FIGMA: Frame "Class of 2028 · Student directory".

   WHAT STUDENTS PRACTISE HERE
   1. Reading data and filters from the NgRx store with `selectSignal`
   2. Dispatching actions when the page opens or filters change
   ===================================================================== */
import { Component, OnInit, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { StudentCard } from '../../components/student-card/student-card';
import { SortMode, StudentsActions } from '../../store/students.actions';
import {
  selectAllStudents,
  selectError,
  selectFaculties,
  selectLoading,
  selectSearchText,
  selectSelectedFaculty,
  selectSortBy,
  selectVisibleStudents,
} from '../../store/students.selectors';

@Component({
  selector: 'app-student-page',
  imports: [StudentCard],
  templateUrl: './students-page.html',
  styleUrl: './students-page.css',
})
export class StudentsPage implements OnInit {
  private readonly store = inject(Store);

  // Read state from the NgRx store as signals
  protected readonly students = this.store.selectSignal(selectAllStudents);
  protected readonly loading = this.store.selectSignal(selectLoading);
  protected readonly errorMessage = this.store.selectSignal(selectError);
  protected readonly searchText = this.store.selectSignal(selectSearchText);
  protected readonly selectedFaculty = this.store.selectSignal(selectSelectedFaculty);
  protected readonly sortBy = this.store.selectSignal(selectSortBy);
  protected readonly faculties = this.store.selectSignal(selectFaculties);
  protected readonly visibleStudents = this.store.selectSignal(selectVisibleStudents);

  // "08" style counter used by the tab label in the design.
  protected readonly totalLabel = computed(() => String(this.students().length).padStart(2, '0'));

  ngOnInit(): void {
    this.store.dispatch(StudentsActions.pageOpened());
  }

  protected onSearch(event: Event): void {
    const searchText = (event.target as HTMLInputElement).value;
    this.store.dispatch(StudentsActions.searchChanged({ searchText }));
  }

  protected onFacultyChange(event: Event): void {
    const faculty = (event.target as HTMLSelectElement).value;
    this.store.dispatch(StudentsActions.facultyChanged({ faculty }));
  }

  protected onSortChange(event: Event): void {
    const sortBy = (event.target as HTMLSelectElement).value as SortMode;
    this.store.dispatch(StudentsActions.sortChanged({ sortBy }));
  }

  protected scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
