<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $event = (string) $request->string('event');
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';

        $logs = Activity::query()
            ->with('causer:id,name')
            ->when($search !== '', fn ($query) => $query->where('description', 'like', "%{$search}%"))
            ->when($event !== '', fn ($query) => $query->where('event', $event))
            ->orderBy('created_at', $dir)
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Activity $log) => [
                'id' => $log->id,
                'description' => $log->description,
                'event' => $log->event,
                'log_name' => $log->log_name,
                'subject' => $log->subject_type ? class_basename($log->subject_type) : null,
                'causer' => $log->causer?->name,
                'created_at' => $log->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/activity-logs/index', [
            'logs' => $logs,
            'events' => Activity::query()->whereNotNull('event')->distinct()->orderBy('event')->pluck('event'),
            'query' => [
                'search' => $search,
                'dir' => $dir,
                'event' => $event !== '' ? $event : null,
            ],
        ]);
    }
}
