<?php

use App\Http\Middleware\AuthRole;
use App\Http\Middleware\EnsurePasswordNotExpired;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            EnsurePasswordNotExpired::class,
            HandleInertiaRequests::class,
        ]);

        // $middleware->throttleApi();

        $middleware->alias([
            'auth.role' => AuthRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            $status = $response->getStatusCode();

            if (! in_array($status, [401, 402, 403, 404, 419, 429, 500, 503], true)
                || $request->is('api/*')
                || $request->expectsJson() && ! $request->header('X-Inertia')
                || (app()->hasDebugModeEnabled() && in_array($status, [500, 503], true))) {
                return $response;
            }

            return Inertia::render('error', [
                'status' => $status,
                'message' => $exception instanceof HttpExceptionInterface ? $exception->getMessage() : '',
            ])->toResponse($request)->setStatusCode($status);
        });
    })->create();
