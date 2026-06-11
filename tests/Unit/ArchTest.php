<?php

arch('tidak ada fungsi debug yang tertinggal')
    ->expect(['dd', 'dump', 'ray', 'var_dump', 'dexit'])
    ->not->toBeUsed();

arch('controller mewarisi base Controller')
    ->expect('App\Http\Controllers')
    ->toExtend('App\Http\Controllers\Controller');

arch('enum berada di namespace App\Enums dan berupa enum')
    ->expect('App\Enums')
    ->toBeEnums();

arch('service adalah class di App\Services')
    ->expect('App\Services')
    ->toBeClasses();

arch('form request mewarisi FormRequest')
    ->expect('App\Http\Requests')
    ->toExtend('Illuminate\Foundation\Http\FormRequest');
