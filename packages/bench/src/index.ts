import { logBench } from './_super'
import { get as getClis } from './clis'
import { get as runParser } from './parser'
import { get as runVersions } from './versions'

const run = async () => {
	await logBench(await runParser())
	await logBench(await runVersions())
	await logBench(await getClis())
}

run()
