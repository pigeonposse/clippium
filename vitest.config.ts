import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		include: ['packages/**/src/**/*.test.ts'],
		typecheck: {
			enabled: false,
			include: ['packages/**/src/**/*.test-d.ts'],
		},
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json-summary', 'html'],
			include: ['packages/*/src/**/*.ts', 'packages/*/*/src/**/*.ts', 'packages/preset/*/src/**/*.ts'],
			exclude: ['**/*.test.ts', '**/*.test-d.ts', '**/*.example.ts', '**/examples/**'],
			thresholds: {
				'packages/core/src/**/*.ts': {
					statements: 90,
					branches: 85,
					functions: 90,
					lines: 90,
				},
				'packages/preset/default/src/**/*.ts': {
					statements: 90,
					branches: 90,
					functions: 90,
					lines: 90,
				},
				'packages/preset/config/src/**/*.ts': {
					statements: 60,
					branches: 50,
					functions: 55,
					lines: 60,
				},
				'packages/toolkit/src/**/*.ts': {
					statements: 65,
					branches: 50,
					functions: 60,
					lines: 65,
				},
				'packages/utils/i18n/src/**/*.ts': {
					statements: 85,
					branches: 75,
					functions: 90,
					lines: 85,
				},
				'packages/utils/updater/src/**/*.ts': {
					statements: 65,
					branches: 50,
					functions: 65,
					lines: 65,
				},
			},
		},
	},
})
