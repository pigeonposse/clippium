import { Bench } from 'tinybench'

export const getBench = async (opts: { name: string; add: { [flag: string]: () => Promise<any> | any } }) => {
	const bench = new Bench({
		time: 100,
		name: opts.name,
	})

	for (const flag of Object.keys(opts.add))
		bench.add(flag, async () => {
			try {
				await opts.add[flag]()
			} catch (error) {
				throw new Error(`Error running "${flag}": ${error instanceof Error ? error.message : 'Unknown error'}`)
			}
		})

	await bench.run()
	const getLatency = (task: (typeof bench.tasks)[number]) => {
		return task.result && 'latency' in task.result ? task.result.latency.mean : undefined
	}
	const results = [...bench.tasks].sort((a, b) => (getLatency(a) || 0) - (getLatency(b) || 0))

	const all = bench.table()
	const resume = results.map(task => {
		const latency = getLatency(task)
		return {
			name: task.name,
			'mean (ms)': latency?.toFixed(6),
			'ops/sec': (1 / (latency || 1)).toFixed(2),
		}
	})

	return {
		name: bench.name,
		all,
		resume,
	}
}

export const runBench = async (opts: { name: string; add: { [flag: string]: () => Promise<any> | any } }) => {
	const bench = await getBench(opts)

	console.log(bench.name)
	console.table(bench.all)
	console.table(bench.resume)
}

export const logBench = async (bench: Awaited<ReturnType<typeof getBench>>) => {
	console.log(bench.name)
	console.table(bench.all)
	console.table(bench.resume)
}
