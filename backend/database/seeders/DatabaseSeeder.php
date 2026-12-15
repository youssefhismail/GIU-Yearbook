<?php

namespace Database\Seeders;

use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // STEP 2: The same account the mock server had. FOR THE LAB ONLY:
        // a real project never writes a password in code.
        // The password is hashed for us: the User model has a 'hashed' cast.
        User::create([
            'name' => 'Maya Hassan',
            'email' => 'mock.user@student.giu-uni.de',
            'password' => 'password123',
        ])->forceFill([
            // The login belongs to the student you created first in Lab 9 (Maya).
            'student_id' => Student::where('name', 'Maya Hassan')->value('id'),
        ])->save();
    }
}
