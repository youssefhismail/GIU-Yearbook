/* =====================================================================
   FILE: src/app/store/students.reducer.ts
   WHAT: Pure function that takes the old state + an action and returns
         the new state using NgRx EntityAdapter.
   ===================================================================== */
import { EntityState, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { Student } from '../models/student.model';
import { SortMode, StudentsActions } from './students.actions';

export interface StudentsState extends EntityState<Student> {
  loading: boolean;
  error: string;
  searchText: string;
  selectedFaculty: string;
  sortBy: SortMode;
}

export const adapter = createEntityAdapter<Student>();

export const initialState: StudentsState = adapter.getInitialState({
  loading: false,
  error: '',
  searchText: '',
  selectedFaculty: 'all',
  sortBy: 'featured',
});

export const studentsReducer = createReducer(
  initialState,
  on(StudentsActions.pageOpened, (s) =>
    s.ids.length > 0 ? s : { ...s, loading: true, error: '' },
  ),
  on(StudentsActions.loadSuccess, (s, { students }) =>
    adapter.setAll(students, { ...s, loading: false, error: '' }),
  ),
  on(StudentsActions.loadFailure, (s, { error }) => ({
    ...s,
    loading: false,
    error,
  })),
  on(StudentsActions.searchChanged, (s, { searchText }) => ({
    ...s,
    searchText,
  })),
  on(StudentsActions.facultyChanged, (s, { faculty }) => ({
    ...s,
    selectedFaculty: faculty,
  })),
  on(StudentsActions.sortChanged, (s, { sortBy }) => ({
    ...s,
    sortBy,
  })),
);

