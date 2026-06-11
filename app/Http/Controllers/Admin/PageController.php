<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePageRequest;
use App\Models\Page;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function index(): Response
    {
        $pages = Page::query()
            ->select(['id', 'slug', 'title', 'is_active', 'updated_at'])
            ->orderBy('title')
            ->get();

        return Inertia::render('admin/pages/index', [
            'pages' => $pages,
        ]);
    }

    public function edit(Page $page): Response
    {
        return Inertia::render('admin/pages/edit', [
            'page' => $page->only(['id', 'slug', 'title', 'content', 'is_active']),
        ]);
    }

    public function update(UpdatePageRequest $request, Page $page): RedirectResponse
    {
        $data = $request->validated();
        $data['is_active'] = $request->boolean('is_active');

        $page->update($data);

        return redirect()
            ->route('admin.pages.index')
            ->with('success', "Halaman \"{$page->title}\" berhasil diperbarui.");
    }
}
