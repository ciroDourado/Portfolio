<?php

namespace App\Filament\Resources\Courses\Schemas;

use App\Models\Course;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Schema;

class CourseInfolist
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextEntry::make('uuid')
                    ->label('UUID'),
                TextEntry::make('title'),
                TextEntry::make('issuer'),
                TextEntry::make('description')
                    ->html()
                    ->prose()
                    ->placeholder('-')
                    ->columnSpanFull(),
                TextEntry::make('workload_minutes')
                    ->label('Workload')
                    ->formatStateUsing(fn (?int $state): ?string => Course::formatWorkload($state))
                    ->placeholder('-'),
                TextEntry::make('completed_at')
                    ->date()
                    ->placeholder('In progress'),
                TextEntry::make('credential_id')
                    ->label('Credential ID')
                    ->placeholder('-'),
                TextEntry::make('credential_url')
                    ->label('Credential URL')
                    ->placeholder('-'),
                TextEntry::make('certificate_url')
                    ->label('Certificate file')
                    ->placeholder('-'),
                TextEntry::make('created_at')
                    ->dateTime()
                    ->placeholder('-'),
                TextEntry::make('updated_at')
                    ->dateTime()
                    ->placeholder('-'),
            ]);
    }
}
