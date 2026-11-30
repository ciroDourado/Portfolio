<?php

namespace App\Models;

use App\Models\Concerns\DeletesReplacedFiles;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Profile extends Model
{
    use DeletesReplacedFiles, HasUuids;

    protected $fillable = [
        'name',
        'headline',
        'location',
        'email',
        'bio',
        'avatar_url',
        'github_url',
        'linkedin_url',
        'cv_url',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    protected function fileAttributes(): array
    {
        return ['avatar_url', 'cv_url'];
    }
}
