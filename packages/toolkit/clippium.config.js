/**
 * @type {import('./src/index').Config}
 */
export default {
	plugin: {
		random: {
			desc: 'Random test plugin',
			more: 'info: https://github.com/pigeonposse/clippium/blob/main/packages/toolkit/clippium.config.js',
			convert: {
				toData: {
					flags: {
						type: {
							type: 'string',
							desc: 'Type name',
							alias: ['t'],
							required: true,
						},
					},
					fn: async ({ input, flags }) => {
						console.log(input, flags)
						return {
							name: 'testName',
							desc: 'TestDesc',
							commands: { test: { desc: 'Test command' } },
						}
					},
				},
			},
		},
	},
}
