<?php

namespace App\Models;

use App\Contracts\LinkContract;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class GithubLink extends Model implements LinkContract
{
    use HasUuids;

    protected $fillable = [
        'account',
    ];

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function url(): string
    {
        return "https://github.com/{$this->account}";
    }
}
