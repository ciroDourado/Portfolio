<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('courses')
            ->whereNotNull('description')
            ->lazyById()
            ->each(function (object $course): void {
                if ($this->isHtml($course->description)) {
                    return;
                }

                DB::table('courses')
                    ->where('id', $course->id)
                    ->update(['description' => $this->toHtml($course->description)]);
            });
    }

    public function down(): void
    {
        DB::table('courses')
            ->whereNotNull('description')
            ->lazyById()
            ->each(function (object $course): void {
                if (! $this->isHtml($course->description)) {
                    return;
                }

                DB::table('courses')
                    ->where('id', $course->id)
                    ->update(['description' => $this->toText($course->description)]);
            });
    }

    private function isHtml(string $value): bool
    {
        return preg_match('/<(p|ul|ol|li|br|strong|em|a|h[1-6]|blockquote)\b/i', $value) === 1;
    }

    private function toHtml(string $text): ?string
    {
        $blocks = [];

        foreach (preg_split('/\R/u', trim($text)) as $line) {
            $line = trim($line);
            $last = array_key_last($blocks);

            if ($line === '') {
                if ($last !== null && $blocks[$last]['type'] === 'paragraph') {
                    $blocks[$last]['open'] = false;
                }

                continue;
            }

            if (preg_match('/^[-*•]\s+(.+)$/u', $line, $match) === 1) {
                if ($last !== null && $blocks[$last]['type'] === 'list') {
                    $blocks[$last]['lines'][] = $match[1];
                } else {
                    $blocks[] = ['type' => 'list', 'open' => true, 'lines' => [$match[1]]];
                }

                continue;
            }

            if ($last !== null && $blocks[$last]['type'] === 'paragraph' && $blocks[$last]['open']) {
                $blocks[$last]['lines'][] = $line;
            } else {
                $blocks[] = ['type' => 'paragraph', 'open' => true, 'lines' => [$line]];
            }
        }

        $html = '';

        foreach ($blocks as $block) {
            $lines = array_map(
                fn (string $line): string => htmlspecialchars($line, ENT_NOQUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8'),
                $block['lines'],
            );

            $html .= $block['type'] === 'list'
                ? '<ul><li><p>'.implode('</p></li><li><p>', $lines).'</p></li></ul>'
                : '<p>'.implode('<br>', $lines).'</p>';
        }

        return $html === '' ? null : $html;
    }

    private function toText(string $html): ?string
    {
        $text = preg_replace('/<li[^>]*>\s*(<p[^>]*>)?/i', '- ', $html);
        $text = preg_replace('/<br\s*\/?>/i', "\n", $text);
        $text = preg_replace('/<\/(p|li|ul|ol|h[1-6]|blockquote)>/i', "\n\n", $text);
        $text = html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\n{3,}/', "\n\n", $text));

        return $text === '' ? null : $text;
    }
};
