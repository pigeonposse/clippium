import { readClippiumData } from '../_shared/data'
import { writeFile } from '../_shared/file'
import { getInputFlag, getOutputFlag } from '../_shared/flags'
import { getDocsPlugin } from '../convert/service'

import type { AnyPlugin } from '../plugin'
import type { Clippium, ClippiumData } from 'clippium'

export class Docs<Plugins extends { [k: string]: AnyPlugin }> {
	#plugins
	#fnData
	constructor(plugins: Plugins, fnData: Parameters<Clippium<ClippiumData>['fn']>[0]) {
		this.#plugins = plugins
		this.#fnData = fnData
	}

	async #getInputData(i: string) {
		return await readClippiumData(i)
	}

	#getInput(): string {
		return getInputFlag(this.#fnData.flags)
	}

	#getOutput(): string | undefined {
		return getOutputFlag(this.#fnData.flags)
	}

	#getPlugin(key: string) {
		return getDocsPlugin(this.#plugins, key)
	}

	async run(key: string) {
		const plugin = this.#getPlugin(key)
		const input = this.#getInput()
		const output = this.#getOutput()

		const res = await plugin.fn({
			input: await this.#getInputData(input),
			...this.#fnData,
		})

		if (!output) return console.log(res)
		else await writeFile(output, res)
	}
}
