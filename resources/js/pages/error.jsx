import React from 'react';
import { Head, InertiaLink, usePage } from '@/util/Inertia';
import logo from '@/img/brand/hr-fabrics-logo-horizontal.svg';

const messages = {
    401: ['Unauthorized', 'You need to sign in before you can view this page.'],
    402: [
        'Payment Required',
        'This feature needs an active subscription to continue.',
    ],
    403: [
        'Access denied',
        "You don't have permission to view this page. Ask an administrator if you think this is a mistake.",
    ],
    404: [
        'Page not found',
        "The page you're looking for doesn't exist or may have been moved. Check the address or head back to the dashboard.",
    ],
    419: [
        'Page expired',
        'Your session timed out for security. Refresh the page and try again.',
    ],
    429: [
        'Too many requests',
        "You're going a little fast. Wait a moment, then try again.",
    ],
    500: [
        'Something went wrong',
        'An unexpected error occurred on our side. Please try again in a moment — if it keeps happening, let the team know.',
    ],
    503: [
        'Be right back',
        "We're doing some quick maintenance. Please check back in a few minutes.",
    ],
};

const ErrorPage = () => {
    const { status, message, appName } = usePage().props;
    const [title, detail] = messages[status] ?? [
        'Something went wrong',
        'Something went wrong while loading this page.',
    ];
    const heading = status === 403 && message ? message : title;

    return (
        <>
            <Head title={`${status} ${title}`} />
            <main className="hf-error">
                <div className="hf-error-card">
                    <a href="/" className="hf-error-logo">
                        <img src={logo} alt={appName || 'HR Fabrics'} />
                    </a>
                    <div className="hf-error-code" aria-hidden="true">
                        {status}
                    </div>
                    <span className="hf-error-eyebrow">Error {status}</span>
                    <h1 className="hf-error-title">{heading}</h1>
                    <p className="hf-error-desc">{detail}</p>
                    <div className="hf-error-actions">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() =>
                                window.history.length > 1
                                    ? window.history.back()
                                    : (window.location.href = '/')
                            }
                        >
                            Go back
                        </button>
                        <InertiaLink href="/" className="btn btn-primary">
                            Back to dashboard
                        </InertiaLink>
                    </div>
                </div>
                <footer className="hf-error-footer">
                    &copy; {new Date().getFullYear()} {appName || 'HR Fabrics'}
                </footer>
            </main>
        </>
    );
};

export default ErrorPage;
