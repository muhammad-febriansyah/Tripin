<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/**
 * Dilempar saat aturan bisnis booking dilanggar (kuota habis, stok rental kurang,
 * transisi status tidak valid, dll). Pesan berbahasa Indonesia untuk ditampilkan ke user.
 */
class BookingException extends RuntimeException {}
