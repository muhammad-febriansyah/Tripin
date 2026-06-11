<?php

declare(strict_types=1);

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithTitle;

class RevenueReportExport implements FromArray, ShouldAutoSize, WithTitle
{
    /**
     * @param  array<string, mixed>  $revenue
     */
    public function __construct(
        private readonly array $revenue,
        private readonly string $from,
        private readonly string $to,
    ) {}

    /**
     * @return array<int, array<int, string|int>>
     */
    public function array(): array
    {
        $rows = [
            ['Laporan Pendapatan', "{$this->from} s/d {$this->to}"],
            ['Total Pendapatan', (int) $this->revenue['total']],
            ['Jumlah Transaksi', (int) $this->revenue['count']],
            [],
            ['Per Metode', 'Jumlah', 'Transaksi'],
        ];

        foreach ($this->revenue['by_method'] as $m) {
            $rows[] = [$m['method'], $m['total'], $m['count']];
        }

        $rows[] = [];
        $rows[] = ['Per Tour', 'Pendapatan'];
        foreach ($this->revenue['by_tour'] as $t) {
            $rows[] = [$t['tour'], $t['total']];
        }

        $rows[] = [];
        $rows[] = ['Harian', 'Pendapatan'];
        foreach ($this->revenue['daily'] as $d) {
            $rows[] = [$d['date'], $d['total']];
        }

        return $rows;
    }

    public function title(): string
    {
        return 'Pendapatan';
    }
}
