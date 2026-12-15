<?php

namespace App\Http\Requests;

use App\Models\Student;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Optional challenge 1: the validation rules live here instead of in the
 * controller. Laravel validates BEFORE the controller method runs and
 * answers 422 by itself when the data is invalid.
 *
 * POST /api/students: every field is required.
 */
class StoreStudentRequest extends FormRequest
{
    /** auth:sanctum on the route already requires a signed-in user (Lab 9C). Any signed-in user may send this request. */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $presence = $this->presence();

        return [
            'name' => [$presence, 'string', 'max:100'],
            'faculty' => [$presence, Rule::in(Student::FACULTIES)],
            'classYear' => [$presence, 'integer', 'between:2020,2040'],
            'quote' => [$presence, 'string', 'max:160'],
            'featured' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * The API speaks classYear (like Angular), the table says class_year.
     * Returns the validated data with column names, ready for create()/update().
     */
    public function toColumns(): array
    {
        $data = $this->validated();

        if (array_key_exists('classYear', $data)) {
            $data['class_year'] = $data['classYear'];
            unset($data['classYear']);
        }

        return $data;
    }

    /** 'required' for create. UpdateStudentRequest overrides this. */
    protected function presence(): string
    {
        return 'required';
    }
}
