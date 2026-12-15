/* =====================================================================
   FILE: pages/profile-page/profile-page.ts
   FIGMA: "My Profile · Student editor". Left: the form. Right: preview.
   ===================================================================== */
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { map } from 'rxjs';

import { Student } from '../../models/student.model';
import { AuthService } from '../../services/auth.service';
import { StoryDraftService } from '../../services/story-draft.service';
import { StudentService } from '../../services/student.service';
import { HasUnsavedChanges } from '../../guards/unsaved-changes.guard';

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage implements OnInit, HasUnsavedChanges {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly students = inject(StudentService);
  private readonly drafts = inject(StoryDraftService);

  // STEP 1: The form model. Max lengths come straight from the Figma hints
  // ("40 / 160 characters", "Max. 1,000 characters").
  protected readonly form = this.fb.group({
    quote: ['', [Validators.required, Validators.maxLength(160)]],
    story: ['', [Validators.maxLength(1000)]],
    moment: ['', [Validators.maxLength(200)]],
    next: ['', [Validators.maxLength(120)]],
    // requiredTrue: publishing needs the box ticked. Saving a draft does not check it.
    consent: [false, [Validators.requiredTrue]],
  });

  // STEP 2: A form is NOT a signal. toSignal() turns "the form changed"
  // into a signal, so the counter and the preview card update as you type.
  protected readonly values = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  protected readonly student = signal<Student | null>(null);
  protected readonly user = this.auth.currentUser; // who is signed in (read-only)

  // STEP 3: What the status line at the bottom needs to know.
  protected readonly changed = signal(false); // edited since the last save?
  protected readonly savedAt = signal<string | null>(null); // when was the draft saved?
  protected readonly storageError = signal(false); // the browser refused to save
  protected readonly published = signal(false); // was the profile published?

  protected readonly quoteLength = computed(() => this.values().quote.length);

  constructor() {
    // Any change after the page is ready means "unsaved changes".
    this.form.valueChanges.subscribe(() => this.changed.set(true));
  }

  ngOnInit(): void {
    // STEP 4: Load the signed-in student, then restore the draft if one exists.
    // The guard on this route guarantees currentUser() is not null here.
    const studentId = this.auth.currentUser()!.studentId;

    // LAB 9: The list is paginated now, so the signed-in student might not be
    // on page 1. We ask Laravel for exactly ONE student: GET /api/students/{id}.
    this.students.getStudent(studentId).subscribe((student) => {
      this.student.set(student);
      if (!student) {
        return;
      }

      const draft = this.drafts.load(student.id);
      if (draft) {
        // patchValue fills the form. A saved draft wins over the directory data.
        this.form.patchValue(draft.values);
        this.savedAt.set(draft.savedAt);
      } else {
        // No draft exists yet, so start with the student's directory quote.
        this.form.patchValue({ quote: student.quote });
      }
      // patchValue counts as a "change", so reset the flag afterwards.
      this.changed.set(false);
    });
  }

  protected saveDraft(): void {
    const student = this.student();
    if (!student) {
      return;
    }
    // Save the CURRENT values. Drafts may be incomplete, so we do not
    // check form.valid here (publishing will).
    const time = this.drafts.save(student.id, this.form.getRawValue());
    this.storageError.set(time === null);
    if (time) {
      this.savedAt.set(time);
      this.changed.set(false);
    }
  }

  protected signOut(): void {
    this.auth.logout().subscribe(() => this.router.navigateByUrl('/'));
  }

  // STEP 16: Publish. Unlike a draft, a published profile must be valid.
  protected publish(): void {
    const student = this.student();
    if (!student) {
      return;
    }
    if (this.form.invalid) {
      // Show every red message at once (empty quote, consent not ticked...).
      this.form.markAllAsTouched();
      return;
    }
    // There is no publish endpoint yet (Laravel comes later). After a real
    // submit the draft is no longer needed, so we remove it from localStorage.
    this.drafts.clear(student.id);
    this.savedAt.set(null);
    this.published.set(true);
    this.changed.set(false);
  }

  // STEP 17: The leave guard (unsaved-changes.guard.ts) calls this before
  // the router leaves the page.
  hasUnsavedChanges(): boolean {
    return this.changed();
  }
}

