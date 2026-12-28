<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/test', 'HookPractice')->name('test');
Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
