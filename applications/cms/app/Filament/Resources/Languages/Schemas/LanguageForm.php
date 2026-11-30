<?php

namespace App\Filament\Resources\Languages\Schemas;

use App\Enums\LanguageLevel;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class LanguageForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->required()
                    ->maxLength(255),
                Select::make('level')
                    ->options(LanguageLevel::class)
                    ->required(),
                TextInput::make('description')
                    ->maxLength(255)
                    ->columnSpanFull(),
                TextInput::make('order')
                    ->numeric()
                    ->default(0),
            ]);
    }
}
