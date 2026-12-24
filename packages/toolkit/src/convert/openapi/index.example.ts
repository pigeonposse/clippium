import { Clippium } from 'clippium'
import { argv } from 'node:process'

import { openapi } from '.'

const data = await openapi.convertToData('https://petstore.swagger.io/v2/swagger.json')

const cli = new Clippium(data)

cli.fn = async data => {
	console.log(data.utils.getHelp())
}

cli.run(argv.slice(2))
