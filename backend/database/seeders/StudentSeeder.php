<?php

namespace Database\Seeders;

use App\Models\Student;
use Illuminate\Database\Seeder;

/**
 * Optional challenge 3: php artisan migrate:fresh --seed
 * fills the students table with 30 fake students in one command.
 */
class StudentSeeder extends Seeder
{
    public function run(): void
    {
        Student::factory()->count(30)->create();
    }
}
