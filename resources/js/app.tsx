import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import './echo';

const appName = import.meta.env.VITE_APP_NAME || 'ZedOps';

createInertiaApp({
	title: title => `${title} - ${appName} AI-Powered Construction Management`,
	resolve: name => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
	setup({ el, App, props }) {
		const root = createRoot(el);
		document.body.style.backgroundColor = '#f3f4f6';
		root.render(<App {...props} />);
	},
	progress: {
		color: '#19A776',
	},
});
