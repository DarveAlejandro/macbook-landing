<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/test-hooks', 'HookPractice')->name('test-hooks');
Route::inertia('/test-animations', 'AnimationPractice')->name('test-animations');
Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
