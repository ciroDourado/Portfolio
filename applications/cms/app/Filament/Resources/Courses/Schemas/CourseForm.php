<?php

namespace App\Filament\Resources\Courses\Schemas;

use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\FusedGroup;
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
                RichEditor::make('description')
                    ->toolbarButtons([
                        ['bold', 'italic', 'link'],
                        ['bulletList', 'orderedList'],
                        ['undo', 'redo'],
                    ])
                    ->columnSpanFull(),
                FusedGroup::make([
                    TextInput::make('workload_hours_part')
                        ->label('Hours')
                        ->validationAttribute('workload hours')
                        ->numeric()
                        ->integer()
                        ->minValue(0)
                        ->maxValue(9999)
                        ->suffix('h'),
                    TextInput::make('workload_minutes_part')
                        ->label('Minutes')
                        ->validationAttribute('workload minutes')
                        ->numeric()
                        ->integer()
                        ->minValue(0)
                        ->maxValue(59999)
                        ->suffix('min'),
                ])
                    ->label('Workload')
                    ->columns(2)
                    ->helperText('Fill in hours, minutes or both: they are added together, so 90 min is saved as 1 h 30 min.'),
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

    public static function splitWorkload(array $data): array
    {
        $total = (int) ($data['workload_minutes'] ?? 0);

        unset($data['workload_minutes']);

        $data['workload_hours_part'] = intdiv($total, 60) ?: null;
        $data['workload_minutes_part'] = $total % 60 ?: null;

        return $data;
    }

    public static function joinWorkload(array $data): array
    {
        $total = (int) ($data['workload_hours_part'] ?? 0) * 60 + (int) ($data['workload_minutes_part'] ?? 0);

        unset($data['workload_hours_part'], $data['workload_minutes_part']);

        $data['workload_minutes'] = $total > 0 ? $total : null;

        return $data;
    }
}
