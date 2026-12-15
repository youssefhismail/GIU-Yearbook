import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  studentId: number;
  name: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private readonly _currentUser = signal<User | null>(null);
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);

  // Switch between mock-api and real backend automatically
  private baseUrl = environment.useMockAuth ? '/mock-api' : `${environment.apiUrl}/auth`;

  // Signal holding the signed-in user state

  /**
   * STEP 1: Login
   * POST /mock-api/login
   * Expects: { email, password, remember }
   */
  login(credentials: LoginPayload): Observable<User> {
    // LAB 9B: Laravel Sanctum wants a CSRF cookie BEFORE the first POST.
    // GET /sanctum/csrf-cookie answers with a Set-Cookie header called
    // XSRF-TOKEN. Angular then copies that cookie into an X-XSRF-TOKEN
    // header on every POST by itself (for relative URLs like /api/...).
    // The mock server needs none of this, so we skip the call there.
    const csrf$: Observable<unknown> = environment.useMockAuth
      ? of(null)
      : this.http.get('/sanctum/csrf-cookie', { withCredentials: true });

    return csrf$.pipe(
      switchMap(() =>
        this.http.post<User>(`${this.baseUrl}/login`, credentials, {
          withCredentials: true, // IMPORTANT: Allows browser to store the HttpOnly cookie
        }),
      ),
      tap((user) => this._currentUser.set(user)),
    );
  }

  /**
   * STEP 2: Check current session ("Who am I?")
   * GET /mock-api/me
   */
  checkSession(): Observable<User> {
    return this.http
      .get<User>(`${this.baseUrl}/me`, {
        withCredentials: true, // Sends the HttpOnly session cookie back to the server
      })
      .pipe(
        tap({
          next: (user) => this._currentUser.set(user),
          error: () => this._currentUser.set(null),
        }),
      );
  }

  /**
   * STEP 3: Logout
   * POST /mock-api/logout
   */
  logout(): Observable<void> {
    return this.http
      .post<void>(
        `${this.baseUrl}/logout`,
        {},
        {
          withCredentials: true,
        },
      )
      .pipe(tap(() => this._currentUser.set(null)));
  }
}
