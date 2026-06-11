<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['code', 'amount', 'created_at'];

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';
        $status = (string) $request->string('status');
        $method = (string) $request->string('method');

        $payments = Payment::query()
            ->select(['id', 'code', 'booking_id', 'type', 'method', 'amount', 'direction', 'status', 'paid_at', 'created_at'])
            ->with(['booking:id,code,customer_id', 'booking.customer:id,name'])
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w->where('code', 'like', "%{$search}%")
                ->orWhereHas('booking', fn ($b) => $b->where('code', 'like', "%{$search}%"))))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($method !== '', fn ($q) => $q->where('method', $method))
            ->orderBy($sort, $dir)
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Payment $p) => [
                'id' => $p->id,
                'code' => $p->code,
                'booking_code' => $p->booking?->code,
                'booking_id' => $p->booking?->id,
                'customer' => $p->booking?->customer?->name,
                'type' => $p->type->value,
                'method' => $p->method->value,
                'amount' => $p->amount,
                'direction' => $p->direction->value,
                'status' => $p->status->value,
                'paid_at' => $p->paid_at?->toIso8601String(),
                'created_at' => $p->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/payments/index', [
            'payments' => $payments,
            'statuses' => collect(PaymentStatus::cases())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
            'methods' => collect(PaymentMethod::cases())->map(fn ($m) => ['value' => $m->value, 'label' => $m->label()]),
            'types' => collect(PaymentType::cases())->map(fn ($t) => ['value' => $t->value, 'label' => $t->label()]),
            'query' => [
                'search' => $search,
                'sort' => $sort,
                'dir' => $dir,
                'status' => $status !== '' ? $status : null,
                'method' => $method !== '' ? $method : null,
            ],
        ]);
    }
}
