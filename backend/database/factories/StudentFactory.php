<?php

namespace Database\Factories;

use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Optional challenge 3: builds fake students for tests and the seeder.
 *
 * @extends Factory<Student>
 */
class StudentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->firstName().' '.fake()->lastName(),
            // The same list the validation rules use, so fake data is always valid data.
            'faculty' => fake()->randomElement(Student::FACULTIES),
            'class_year' => fake()->numberBetween(2026, 2029),
            'quote' => fake()->sentence(8),
            'featured' => fake()->boolean(20), // about 1 in 5 is featured
        ];
    }

    /** Student::factory()->featured()->create() */
    public function featured(): static
    {
        return $this->state(['featured' => true]);
    }
}
