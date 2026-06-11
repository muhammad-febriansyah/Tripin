<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function show(Page $page): Response
    {
        abort_unless($page->is_active, 404);

        return Inertia::render('public/page', [
            'page' => [
                'title' => $page->title,
                'content' => $page->content,
                'updatedAt' => $page->updated_at?->translatedFormat('d F Y'),
            ],
        ]);
    }
}
