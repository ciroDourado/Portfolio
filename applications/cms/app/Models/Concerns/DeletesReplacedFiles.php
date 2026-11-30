<?php

namespace App\Models\Concerns;

use Illuminate\Support\Facades\Storage;

trait DeletesReplacedFiles
{
    abstract protected function fileAttributes(): array;

    protected static function bootDeletesReplacedFiles(): void
    {
        static::updated(function (self $model): void {
            foreach ($model->fileAttributes() as $attribute) {
                if ($model->wasChanged($attribute)) {
                    $model->deleteStoredFile($model->getOriginal($attribute));
                }
            }
        });

        static::deleted(function (self $model): void {
            foreach ($model->fileAttributes() as $attribute) {
                $model->deleteStoredFile($model->getAttribute($attribute));
            }
        });
    }

    protected function deleteStoredFile(?string $path): void
    {
        if (blank($path)) {
            return;
        }

        Storage::disk(config('filament.default_filesystem_disk'))->delete($path);
    }
}
