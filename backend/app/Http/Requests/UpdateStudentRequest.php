<?php

namespace App\Http\Requests;

/**
 * PUT   /api/students/{student} -> replace: every field is required
 * PATCH /api/students/{student} -> change some: each field is validated only if sent
 */
class UpdateStudentRequest extends StoreStudentRequest
{
    protected function presence(): string
    {
        return $this->isMethod('put') ? 'required' : 'sometimes';
    }
}
