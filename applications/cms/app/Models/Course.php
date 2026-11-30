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
        'workload_minutes',
        'completed_at',
        'credential_id',
        'credential_url',
        'certificate_url',
    ];

    protected $casts = [
        'workload_minutes' => 'integer',
        'completed_at' => 'date',
    ];

    public static function formatWorkload(?int $minutes): ?string
    {
        if (! $minutes || $minutes < 0) {
            return null;
        }

        $hours = intdiv($minutes, 60);
        $rest = $minutes % 60;
        $parts = [];

        if ($hours > 0) {
            $parts[] = $hours.' h';
        }

        if ($rest > 0) {
            $parts[] = $rest.' min';
        }

        return implode(' ', $parts);
    }

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    protected function fileAttributes(): array
    {
        return ['certificate_url'];
    }
}
