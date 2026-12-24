export const getInputFlag = (flags: Record<string, unknown>): string => {
	const input = flags.input || flags.i
	if (typeof input === 'string' && input) return input
	throw new Error('Input not found. Use the -i,--input flag')
}

export const getOutputFlag = (flags: Record<string, unknown>): string | undefined => {
	const output = flags.output || flags.o
	return typeof output === 'string' && output ? output : undefined
}
