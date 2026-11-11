/* =====================================================================
   FILE: src/app/store/students.selectors.ts
   WHAT: Functions that read or derive slices of the students state.
   ===================================================================== */
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { adapter, StudentsState } from './students.reducer';

export const selectStudentsState = createFeatureSelector<StudentsState>('students');

const { selectAll, selectEntities } = adapter.getSelectors(selectStudentsState);

export const selectAllStudents = selectAll;
export const selectStudentEntities = selectEntities;

export const selectLoading = createSelector(selectStudentsState, (s) => s.loading);
export const selectError = createSelector(selectStudentsState, (s) => s.error);
export const selectSearchText = createSelector(selectStudentsState, (s) => s.searchText);
export const selectSelectedFaculty = createSelector(selectStudentsState, (s) => s.selectedFaculty);
export const selectSortBy = createSelector(selectStudentsState, (s) => s.sortBy);

export const selectFaculties = createSelector(selectAllStudents, (students) =>
  [...new Set(students.map((s) => s.faculty))].sort(),
);

export const selectVisibleStudents = createSelector(
  selectAllStudents,
  selectSearchText,
  selectSelectedFaculty,
  selectSortBy,
  (students, searchText, faculty, sortBy) => {
    const text = searchText.trim().toLowerCase();
    const filtered = students.filter(
      (s) => s.name.toLowerCase().includes(text) && (faculty === 'all' || s.faculty === faculty),
    );
    return sortBy === 'name'
      ? filtered.sort((a, b) => a.name.localeCompare(b.name))
      : filtered.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
  },
);

export const selectStudentById = (id: number) =>
  createSelector(selectStudentEntities, (entities) => entities[id] ?? null);

