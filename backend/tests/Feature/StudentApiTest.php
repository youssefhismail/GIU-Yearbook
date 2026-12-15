<?php

namespace Tests\Feature;

use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class StudentApiTest extends TestCase
{
    use RefreshDatabase;

    // LAB 9C: every write needs a signed-in user (auth:sanctum), so these
    // tests act as one. AuthApiTest checks what a visitor gets (401).
    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create());
    }

    public function test_upload_photo_saves_cloudinary_url_and_deletes_old_photo_and_destroy_cleans_up(): void
    {
        config([
            'services.cloudinary' => [
                'cloud_name' => 'demo-cloud',
                'api_key' => '123456',
                'api_secret' => 'secret-key',
                'folder' => 'giu-yearbook/test',
            ],
        ]);

        Http::fake([
            'https://api.cloudinary.com/v1_1/demo-cloud/image/upload' => Http::sequence()
                ->push([
                    'secure_url' => 'https://res.cloudinary.com/demo-cloud/image/upload/v1/first.jpg',
                    'public_id' => 'giu-yearbook/test/first',
                ], 200)
                ->push([
                    'secure_url' => 'https://res.cloudinary.com/demo-cloud/image/upload/v1/second.jpg',
                    'public_id' => 'giu-yearbook/test/second',
                ], 200),
            'https://api.cloudinary.com/v1_1/demo-cloud/image/destroy' => Http::response(['result' => 'ok'], 200),
        ]);

        $student = Student::create([
            'name' => 'Maya Hassan',
            'faculty' => 'Design',
            'class_year' => 2027,
            'quote' => 'Ship it.',
        ]);

        $jpgBytes = file_get_contents(base_path('../public/images/students/maya-hassan.jpg'));
        $file1 = UploadedFile::fake()->createWithContent('maya1.jpg', $jpgBytes);

        $res1 = $this->postJson("/api/students/{$student->id}/photo", ['photo' => $file1]);
        $res1->assertOk()
            ->assertJsonPath('data.photo', 'https://res.cloudinary.com/demo-cloud/image/upload/v1/first.jpg');

        $file2 = UploadedFile::fake()->createWithContent('maya2.jpg', $jpgBytes);
        $res2 = $this->postJson("/api/students/{$student->id}/photo", ['photo' => $file2]);
        $res2->assertOk()
            ->assertJsonPath('data.photo', 'https://res.cloudinary.com/demo-cloud/image/upload/v1/second.jpg');

        $this->deleteJson("/api/students/{$student->id}")->assertNoContent();
        $this->assertDatabaseMissing('students', ['id' => $student->id]);

        Http::assertSentCount(4); // 2 uploads + 1 old image destroy + 1 student destroy
    }

    public function test_store_request_rejects_an_empty_body_with_422(): void
    {
        $this->postJson('/api/students', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'faculty', 'classYear', 'quote']);
    }

    public function test_store_request_rejects_an_unknown_faculty_and_a_text_class_year(): void
    {
        $this->postJson('/api/students', [
            'name' => 'Test', 'faculty' => 'Medicine', 'classYear' => 'abc', 'quote' => 'Hi',
        ])->assertStatus(422)->assertJsonValidationErrors(['faculty', 'classYear']);
    }

    public function test_put_requires_every_field_but_patch_accepts_one(): void
    {
        $student = Student::factory()->create(['name' => 'Before']);

        $this->putJson("/api/students/{$student->id}", [
            'name' => 'After', 'faculty' => 'Business', 'classYear' => 2029,
        ])->assertStatus(422)->assertJsonValidationErrors(['quote']);

        $this->patchJson("/api/students/{$student->id}", ['quote' => 'New'])
            ->assertOk()
            ->assertJsonPath('data.quote', 'New')
            ->assertJsonPath('data.name', 'Before');
    }

    public function test_store_maps_class_year_and_returns_201(): void
    {
        $this->postJson('/api/students', [
            'name' => 'Maya Hassan', 'faculty' => 'Design', 'classYear' => 2027, 'quote' => 'Ship it.',
        ])->assertCreated()->assertJsonPath('data.classYear', 2027);

        $this->assertDatabaseHas('students', ['name' => 'Maya Hassan', 'class_year' => 2027]);
    }

    public function test_student_seeder_creates_30_valid_students(): void
    {
        $this->seed(\Database\Seeders\StudentSeeder::class);

        $this->assertSame(30, Student::count());
        $this->assertSame(0, Student::whereNotIn('faculty', Student::FACULTIES)->count());
    }
}
