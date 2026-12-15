# Lab 9: Experiments, optional challenges and reflection

All results below were measured against the running API (`php artisan serve`, MySQL `giu_yearbook`, 8 students).
The test students created for the experiments were deleted afterwards.

## Experiment A: safe and idempotent

| Send this | Prediction | What I saw |
|---|---|---|
| POST the same body twice. What does `meta.total` do? | It grows by 1 each time: POST is not idempotent. | `total` went 8, 9, 10. Two different students were created (ids 13 and 14) with the same data. |
| PUT the same body twice. Is the second answer different? | No: PUT is idempotent. | Both answers were identical (`200`, same JSON). The row after the second PUT is the same as after the first. |
| GET the same student three times. Does anything change? | No: GET is safe. | Three identical answers. Nothing changed in the database. |

## Experiment B: break it on purpose

| Request | Prediction | What I saw |
|---|---|---|
| `GET /students/99999` | 404 | `404` (route model binding finds no row) |
| `POST` with `"faculty": "Medicine"` | 422 | `422`, `errors.faculty` |
| `POST` with `"classYear": "abc"` | 422 | `422`, `errors.classYear` |
| `PUT` without `quote` | 422 | `422`, `errors.quote` (PUT replaces, so every field is required) |
| `PATCH` with only `{ "quote": "New" }` | 200 | `200`, only the quote changed |
| `DELETE` the same student twice | 204, then 404 | `204`, then `404` |

**Without the `Accept: application/json` header:** request 6 (`POST {}`) still answered `422` with JSON, not an HTML page.
The reason is `bootstrap/app.php`: `shouldRenderJsonWhen(fn ($request) => $request->is('api/*') || $request->expectsJson())`.
It tells Laravel to answer JSON for every `/api/*` route, whatever the client asks for.
Without that line, Laravel would answer a failed validation with a `302` redirect to the previous page (HTML), as the lab sheet describes.
The Postman pre-request script still sends the header, so the collection works either way.

## Optional challenges

1. **FormRequest.** The rules moved out of the controller into `app/Http/Requests/StoreStudentRequest.php` (POST: every field `required`) and `UpdateStudentRequest.php` (PUT `required`, PATCH `sometimes`).
   The controller's `store` and `update` now type-hint the request, so Laravel validates before the method runs.
   `toColumns()` (classYear to class_year) moved into the request too.
2. **Count queries.** `AppServiceProvider::boot()` logs every query with `DB::listen` (only in the `local` environment).
   `GET /api/students` runs **2 queries**:
   ```sql
   select count(*) as `aggregate` from `students`
   select * from `students` order by `featured` desc, `id` asc limit 6 offset 0
   ```
   The first one gives `meta.total` and `last_page`. The second one fetches only the 6 rows of the page.
3. **A seeder.** `database/factories/StudentFactory.php` and `database/seeders/StudentSeeder.php` (30 fake students, faculties taken from `Student::FACULTIES`).
   Run it with `php artisan db:seed --class=StudentSeeder`.
   (In Lab 9 `DatabaseSeeder` called it. Lab 9C replaced `DatabaseSeeder` so that it only creates the login for Maya Hassan, which links to the existing student named Maya Hassan. After `migrate:fresh` there is no such student, so create the 8 students again first, then run `db:seed`.)
   A seeder writes straight to the database with Eloquent: it is fast and repeatable, but it skips the HTTP layer, the validation and the controller.
   POSTing by hand goes through the whole API, so it also tests the API, but it is slow and has to be repeated by hand after every reset.

Tests: `php artisan test` runs the feature tests (validation 422s, PUT vs PATCH, 201 + classYear mapping, the seeder, and the photo upload with a faked Cloudinary). Since Lab 9C the write tests act as a signed-in user, because writes need a login. All pass.

## Reflection questions

**1. Which verb creates, reads, replaces, changes and deletes? Which are safe and which are idempotent? Why is DELETE idempotent although its second answer is 404?**
POST creates, GET reads, PUT replaces, PATCH changes some fields, DELETE removes.
Only GET is safe: it changes nothing on the server.
GET, PUT and DELETE are idempotent. POST is not (Experiment A: two POSTs make two students). PATCH depends on what it does: setting `featured: true` is idempotent, "add 1 to a counter" would not be.
DELETE is idempotent because idempotence is about the state of the server, not the answer. After one DELETE or after two, the student is gone. The second answer is 404 only because there is nothing left to delete.

**2. Why does a bad request get 422 and not 500? Who is at fault in each case?**
422 means the server understood the request but the data is invalid. The client is at fault and can fix the request (the `errors` object says what to fix).
500 means the server crashed: that is our bug. A bad request must never cause a 500, because the client did nothing the API does not expect. Validation catches bad data before it reaches the database, so it becomes a 422.

**3. Why do we check `sort` against a list, and why add `orderBy('id')` after `orderBy('name')`?**
Anything in the URL is controlled by the client. Putting it straight into `orderBy()` lets a client sort by any column (for example `?sort=password` on a users table, which leaks information through the order) or cause a SQL error, which is a 500.
The whitelist (`Rule::in(['featured', 'name'])`) allows only the two sorts we designed. Everything else is a 422.
`orderBy('id')` is a tie-breaker. When two students have the same name (or the same `featured` value), the database may return them in any order, and that order can differ between two queries. Then one student can appear on page 1 and again on page 2, while another never appears. The id is unique, so the full order is always the same.

**4. Why filter and paginate on the server? What would 8,000 students do to the old page?**
The old page downloaded the whole JSON file and filtered it in the browser. With 8,000 students, every visit would download all 8,000 records (megabytes of JSON and photo URLs) just to show 6 cards. It would be slow on mobile data and use a lot of memory.
On the server, the database filters with SQL, and the API sends one page of 6 plus the total. The page loads the same amount of data whether there are 8 or 8,000 students.

**5. Why is a Postman test an integration test? What do Lab 8's unit tests check that it does not?**
A Postman request goes through the real stack: the route, the controller, the validation, Eloquent and MySQL, and checks the real HTTP answer. It tests that the pieces work together.
Lab 8's unit tests test one piece alone, with fakes for its dependencies (for example a component with a fake `StudentService`). They run in milliseconds without a server or a database, and they can check internal logic and edge cases that are hard to trigger through HTTP. When one fails, it points to exactly one piece.

**6. Why do we upload at the backend and not from the browser? Why is the old image deleted last?**
A signed upload needs the API secret. In the browser, anyone could read the secret from the JavaScript. On the backend it stays in `.env`.
The backend can also check the file first (`image`, `mimes`, `max:2048`) and store only the URL in MySQL. Uploading from the browser would need a public "unsigned preset", which lets anyone upload to our account.
The old image is deleted last because each step can fail. The order is upload, save, then delete the old one. If the upload fails, the student keeps the old photo. If the save fails, the old photo is still in the database and still exists. If we deleted the old photo first and the upload then failed, the student would point to an image that no longer exists.
