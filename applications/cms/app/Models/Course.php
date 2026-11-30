<?php

namespace App\Models;

use App\Models\Concerns\DeletesReplacedFiles;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    use DeletesReplacedFiles, HasUuids;

    protected $fillable = [
        'title',
        'issuer',
        'description',
        'workload_hours',
        'completed_at',
        'credential_id',
        'credential_url',
        'certificate_url',
    ];

    protected $casts = [
        'workload_hours' => 'integer',
        'completed_at' => 'date',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    protected function fileAttributes(): array
    {
        return ['certificate_url'];
    }
}
