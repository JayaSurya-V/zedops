import forms from '@tailwindcss/forms';
import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
	darkMode: ['class'],
	content: [
		'./vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
		'./storage/framework/views/*.php',
		'./resources/views/**/*.blade.php',
		'./resources/js/**/*.tsx',
	],

	theme: {
		extend: {
			fontFamily: {
				sans: ['Inter Var', ...defaultTheme.fontFamily.sans],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			colors: {
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					1: 'hsl(var(--chart-1))',
					2: 'hsl(var(--chart-2))',
					3: 'hsl(var(--chart-3))',
					4: 'hsl(var(--chart-4))',
					5: 'hsl(var(--chart-5))',
				},
				sidebar: {
					DEFAULT: 'hsl(var(--A_top-nav-bar-background))',
					foreground: 'hsl(var(--A_top-nav-bar-foreground))',
					primary: 'hsl(var(--A_top-nav-bar-primary))',
					'primary-foreground': 'hsl(var(--A_top-nav-bar-primary-foreground))',
					accent: 'hsl(var(--A_top-nav-bar-accent))',
					'accent-foreground': 'hsl(var(--A_top-nav-bar-accent-foreground))',
					border: 'hsl(var(--A_top-nav-bar-border))',
					ring: 'hsl(var(--A_top-nav-bar-ring))',
				},
				toast: {
					success: {
						border: '#22c55e', // green-500
						bg: '#dcfce7', // green-100
						text: '#166534', // green-800
					},
					warning: {
						border: '#eab308', // yellow-500
						bg: '#fef9c3', // yellow-100
						text: '#78350f', // yellow-900
					},
					info: {
						border: '#3b82f6', // blue-500
						bg: '#dbeafe', // blue-100
						text: '#1e3a8a', // blue-900
					},
					error: {
						border: '#ef4444', // red-500
						bg: '#fee2e2', // red-100
						text: '#991b1b', // red-800
					},
				},
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0',
					},
					to: {
						height: 'var(--radix-accordion-content-height)',
					},
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)',
					},
					to: {
						height: '0',
					},
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
			},
		},
	},

	plugins: [forms, require('tailwindcss-animate')],
};
