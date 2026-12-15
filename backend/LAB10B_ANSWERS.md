# Lab 10B: Connect the Angular students page to the API

## Questions

**Question 1: `data` and `meta`.**
`data` holds the students of the current page (an array of at most `per_page` objects).
`meta` describes the pagination: `current_page`, `last_page`, `per_page` and `total`.
`meta.last_page` tells the page how many pages exist, and `meta.total` how many students match across all pages.

**Question 2: Browser headers that Postman did not send.**
The browser adds `Origin: http://localhost:4200` (and `Referer`), plus `Sec-Fetch-*`, `User-Agent` and `Accept-Language` headers that it sets by itself.
`Origin` is what CORS (and later Sanctum) looks at to decide whether the caller is trusted.
Postman sends none of these unless a script adds them.

**Question 3: Why `debounceTime` and `switchMap`?**
- Without `debounceTime(300)`, typing "maya" sends four requests (`m`, `ma`, `may`, `maya`). The Network tab fills with one request per key. With it, one request goes out 300 ms after the last key.
- Without `switchMap` (for example with `mergeMap`), every request runs to the end, and a slow old answer can arrive after a newer one and overwrite it. With `switchMap`, the Network tab shows the older request as **(canceled)** when a new query starts.

**Question 4: Why does the faculty dropdown use a fixed list?**
The page now holds only one page of students (6 by default).
A list built from the loaded students would only contain the faculties that happen to be on that page, so the other faculties could never be chosen.
`FACULTIES` is the same list as `Student::FACULTIES` in Laravel.

## Step 5 observations

- Reload: one request, `students?page=1&per_page=6&sort=featured`.
- Typing slowly sends one request per pause longer than 300 ms. Typing quickly sends exactly one.
- Page 3, then a faculty change: the next request has `page=1`.
- With `php artisan serve` stopped, the page shows "We could not load the students. Please try again." Starting Laravel again and choosing a faculty brings the cards back, because `catchError` is inside `switchMap`.

## Reflection

1. `debounceTime` reduces how many requests are sent while the user types. `switchMap` makes sure only the newest request's answer is used.
2. `catchError` outside `switchMap` would complete the outer stream on the first error, so no later query would ever send a request. Inside, it only replaces the one failed request with `of(null)`.
3. After a filter change the old page number belongs to a different result set. Page 5 of the old results may not exist in the new ones and would show an empty page.
4. See Question 4: the page holds one page of students, not all of them.
5. The unit test checks **what the page asks for** (the `StudentQuery` passed to a fake service) and how it shows the states. The Postman collection checks that the real Laravel server answers that question correctly (routes, validation, MySQL, status codes).
