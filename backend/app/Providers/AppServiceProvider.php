<?php

namespace App\Providers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Optional challenge 2: write every SQL query to storage/logs/laravel.log,
        // so we can count how many queries one request runs.
        // Only while developing: a production log should not fill up with SQL.
        if ($this->app->environment('local')) {
            DB::listen(fn ($query) => logger($query->sql));
        }
    }
}
