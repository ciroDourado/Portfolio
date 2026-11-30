<?php

namespace App\Filament\Resources\Courses\Schemas;

use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class CourseForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('title')
                    ->required()
                    ->maxLength(255),
                TextInput::make('issuer')
                    ->required()
                    ->maxLength(255),
                Textarea::make('description')
                    ->rows(3)
                    ->columnSpanFull(),
                TextInput::make('workload_hours')
                    ->numeric()
                    ->integer()
                    ->minValue(1)
                    ->maxValue(65535)
                    ->suffix('h'),
                DatePicker::make('completed_at')
                    ->helperText('Leave empty while the course is in progress.'),
                TextInput::make('credential_id')
                    ->label('Credential ID')
                    ->maxLength(255),
                TextInput::make('credential_url')
                    ->label('Credential URL')
                    ->url()
                    ->maxLength(2048),
                FileUpload::make('certificate_url')
                    ->label('Certificate file')
                    ->directory('certificates')
                    ->visibility('public')
                    ->acceptedFileTypes(['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
                    ->helperText('Published as a public file: check that it shows no personal document numbers.')
                    ->columnSpanFull(),
            ]);
    }
}
