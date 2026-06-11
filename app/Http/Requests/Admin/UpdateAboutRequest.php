<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAboutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('pages.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'hero_title' => ['required', 'string', 'max:150'],
            'hero_subtitle' => ['nullable', 'string', 'max:255'],
            'hero_image' => ['nullable', 'string', 'max:255'],
            'hero_image_upload' => ['nullable', 'image', 'max:4096'],
            'story' => ['nullable', 'string', 'max:65535'],
            'vision' => ['nullable', 'string', 'max:2000'],
            'mission' => ['nullable', 'string', 'max:5000'],

            'stats' => ['array', 'max:8'],
            'stats.*.icon' => ['required', 'string', 'max:40'],
            'stats.*.value' => ['required', 'string', 'max:40'],
            'stats.*.label' => ['required', 'string', 'max:60'],

            'values' => ['array', 'max:12'],
            'values.*.icon' => ['required', 'string', 'max:40'],
            'values.*.title' => ['required', 'string', 'max:80'],
            'values.*.description' => ['required', 'string', 'max:300'],

            'team' => ['array', 'max:24'],
            'team.*.name' => ['required', 'string', 'max:80'],
            'team.*.role' => ['required', 'string', 'max:80'],
            'team.*.photo' => ['nullable', 'string', 'max:255'],
            'team.*.photo_upload' => ['nullable', 'image', 'max:4096'],
            'team.*.bio' => ['nullable', 'string', 'max:300'],

            'milestones' => ['array', 'max:20'],
            'milestones.*.year' => ['required', 'string', 'max:20'],
            'milestones.*.title' => ['required', 'string', 'max:120'],
            'milestones.*.description' => ['nullable', 'string', 'max:300'],

            'cta_title' => ['nullable', 'string', 'max:150'],
            'cta_subtitle' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'hero_title' => 'judul hero',
            'story' => 'cerita perusahaan',
            'vision' => 'visi',
            'mission' => 'misi',
        ];
    }
}
