<?php
// GET /slots.php?days=2026-12-01,2026-12-02   which call times are already booked.
// Returns only dates and times, never any personal details.
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

et_cors();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') et_json(['ok' => false, 'error' => 'method'], 405);

$days = array_filter(array_map('trim', explode(',', (string)($_GET['days'] ?? ''))), static fn($d) => preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) === 1);
$days = array_slice(array_values(array_unique($days)), 0, 31);
if (!$days) et_json(['ok' => true, 'taken' => (object)[]]);

$pdo = et_db();
$in = implode(',', array_fill(0, count($days), '?'));
$st = $pdo->prepare("SELECT slot_day, slot_time FROM slots_taken WHERE slot_day IN ($in)");
$st->execute($days);
$taken = [];
foreach ($st->fetchAll() as $r) $taken[$r['slot_day']][] = $r['slot_time'];
et_json(['ok' => true, 'taken' => (object)$taken]);
