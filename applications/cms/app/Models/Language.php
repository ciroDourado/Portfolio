<?php

namespace App\Models;

use App\Enums\LanguageLevel;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Language extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'level',
        'description',
        'order',
    ];

    protected $casts = [
        'level' => LanguageLevel::class,
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }
}
