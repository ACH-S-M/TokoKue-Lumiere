import '../css/app.css';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';

const appName = 'LUMIÈRE';

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : `${appName} — Artisan Patisserie`),
    resolve: (name) => {
        const pages = import.meta.glob<{ default: React.ComponentType<any> }>('./pages/**/*.tsx', {
            eager: true,
        });
        const page = pages[`./pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Inertia page not found: ${name}`);
        }
        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#34251F',
    },
});
