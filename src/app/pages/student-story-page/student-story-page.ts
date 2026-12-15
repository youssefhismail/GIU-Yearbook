/* =====================================================================
   FILE: pages/student-story-page/student-story-page.ts
   WHAT: The page behind /students/:id. Shows one student.
   WHY:  LAB 9: The directory is paginated now, so the student might not
         be on the page we loaded. We ask Laravel for exactly ONE student:
         GET /api/students/{id} (same change as the profile page).
   ===================================================================== */
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-story-page',
  imports: [RouterLink],
  templateUrl: './student-story-page.html',
  styleUrl: './student-story-page.css',
})
export class StudentStoryPage implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly route = inject(ActivatedRoute);

  // STEP 1: Read the :id from the URL. Route params are text, so turn it into a number.
  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  // STEP 2: The student plus the loading/error state.
  protected readonly student = signal<Student | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  ngOnInit(): void {
    // STEP 3: One request for one student. A 404 means "no such student":
    // the template then shows "We could not find this student."
    this.studentService.getStudent(this.id).subscribe({
      next: (student) => {
        this.student.set(student);
        this.loading.set(false);
      },
      error: (err: { status?: number }) => {
        if (err.status !== 404) {
          this.errorMessage.set('We could not load the student. Please try again.');
        }
        this.loading.set(false);
      },
    });
  }
}
