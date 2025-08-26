import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
	// server: {
	// 	https: true, // Force Vite to serve assets over HTTPS
	// },
	plugins: [
		laravel({
			input: ['resources/js/app.tsx', 'resources/css/app.css'],
			refresh: true,
		}),
		react(),
	],
});
