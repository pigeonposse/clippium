# clippium-toolkit

ToolKit for working with clippium CLIs

Scaffold new CLIs, convert existing definitions and generate documentation from a single toolkit.

## Setup

Run it directly with your package manager, or install it as a dependency to use its API.

Execute:

::: code-group

```bash [npm]
npx clippium-toolkit
```

```bash [pnpm]
pnpx install clippium-toolkit
```

```bash [yarn]
yarn dlx clippium-toolkit
```

```bash [bun]
bunx clippium-toolkit
```

```bash [deno]
deno run -A npm:clippium-toolkit
```

:::

Install:

::: code-group

```bash [npm]
npm install clippium-toolkit
```

```bash [pnpm]
pnpm install clippium-toolkit
```

```bash [yarn]
yarn add clippium-toolkit
```

```bash [bun]
bun add clippium-toolkit
```

```bash [deno]
deno add clippium-toolkit
```

:::

## `docs` command

Create documentation for your **Clippium** command instantly from a Clippium data file. Write it to a file with `-o` or send it to stdout.

```js
// src/clippium-data.ts
import { defineData } from 'clippium'

export default defineData({
	// your data
})
```

```bash
clippium-toolkit docs -i src/clippium-data.ts -o docs/cli-api.md
# or
clippium-toolkit docs -i src/clippium-data.ts > docs/cli-api.md
```

## `convert` command

Convert to and from Clippium CLI data.

Use `from-data` to export your existing data and `to-data` to generate Clippium data from external sources.

```js
// src/clippium-data.ts
import { defineData } from 'clippium'

export default defineData({
	// your data
})
```

### From data

The output format is inferred from the destination file extension.

#### Convert a clippium data to json schema

Exports your flags, commands and positionals as a JSON Schema file.

```bash
clippium-toolkit convert schema from-data -i src/clippium-data.ts -o dist/schema.json
```

#### Convert a clippium data to an OpenAPI document

Generates an OpenAPI 3 document with one path per command (or one operation per HTTP method subcommand). Flags become query parameters (or `requestBody` for `body`/`requestBody` flags), positionals become path parameters and the OpenAPI version can be selected with `--version` (`3.0.3` or `3.1.0`). JSON or YAML output is inferred from the destination extension.

```bash
clippium-toolkit convert openapi from-data -i src/clippium-data.ts -o openapi.json
clippium-toolkit convert openapi from-data -i src/clippium-data.ts -o openapi.yaml --version 3.1.0
```

#### Convert a clippium data to a Postman collection

Generates a Postman Collection v2.1 with folders for nested commands, query parameters for flags, path variables for positionals and raw JSON bodies for `body`/`requestBody` flags.

```bash
clippium-toolkit convert postman from-data -i src/clippium-data.ts -o collection.postman_collection.json
```

#### Convert a clippium data to a GraphQL schema

Generates a GraphQL SDL document with a `Query` type field per command, arguments for flags and positionals, enums for `choices` flags, descriptions, defaults and deprecation directives.

```bash
clippium-toolkit convert graphql from-data -i src/clippium-data.ts -o schema.graphql
```

### to data

Each converter reads a different input format and produces Clippium data.

#### Convert a json schema to clippium data

Reads a JSON Schema and turns its properties into flags and nested commands.

```bash
clippium-toolkit convert schema to-data -i src/schema.json -o src/clippium-data.ts
```

#### Convert a openapi schema to clippium data

Fetches an OpenAPI document and creates one command per path and method.

```bash
clippium-toolkit convert openapi to-data -i https://petstore.swagger.io/v2/swagger.json -o ./src/data.js
```

#### Convert a Postman collection to clippium data

Reads a Postman Collection v2.1 document and turns folders into nested commands, requests into commands, query parameters into flags, path variables into positionals and raw bodies into a `body` flag.

```bash
clippium-toolkit convert postman to-data -i ./collection.postman_collection.json -o ./clippium-data.ts
```

#### Convert a typescript type to clippium data

Extracts an exported TypeScript type and converts its fields into flags.

```bash
clippium-toolkit convert type to-data -i ./my-type.ts -o ./clippium-data.ts --type MyType
```

#### Convert a ESM (JS/TS) function to clippium data

Reads a JavaScript/TypeScript function signature and creates flags from its parameters. Use `--export` to select a named export.

```bash
clippium-toolkit convert esm to-data -i ./src/index.js -o ./clippium-data.ts
## or specify function exported
clippium-toolkit convert esm to-data -i /src/index.js -o ./clippium-data.ts --export add
```

## `init` command

Create a new **Clippium** project with the selected template, package manager and editor.

```bash
clippium-toolkit init
# or non-interactive
clippium-toolkit init --name my-cli --template ts --output ./my-cli
# generate the initial CLI data from an existing definition
clippium-toolkit init --name my-cli --template ts --output ./my-cli --from openapi -i ./openapi.json
```

During the interactive flow you can choose to generate the CLI data from a file, URL or inline content. The format is detected automatically (OpenAPI, JSON Schema, existing Clippium data, TypeScript type or ESM function) and you can confirm or change it.

Use `--non-interactive` to disable every prompt. In that mode flags, detected data and derived defaults are used, and missing required values throw an error:

```bash
clippium-toolkit init --non-interactive --name my-cli --output ./my-cli --from openapi -i ./openapi.json
```

## `add` command

Add a **Clippium** CLI instance to an existing project, creating only the entry file.

```bash
clippium-toolkit add
# or non-interactive
clippium-toolkit add --name my-cli --desc "My CLI" --output ./src/cli.ts
# generate the CLI data from an existing definition
clippium-toolkit add --name my-cli --output ./src/cli.ts --from schema -i ./schema.json
# import an existing Clippium data file (JSON, YAML, JS or TS)
clippium-toolkit add --non-interactive --name my-cli --output ./src/cli.ts -i ./src/data.ts
```

The conversion prompts are the same as in `init`: choose the converter, provide its input and the converter-specific flags (`--type`, `--tsconfig`, `--export`). Existing Clippium data can be imported directly with the `clippium` converter.

## Plugins

Plugins are a way to extend the functionality of `clippium-toolkit`.

Use them to add custom documentation generators or new conversion commands.

Read API documentation for more information. [Read more](https://clippium.pigeonposse.com/guide/toolkit/api#createplugin)

### Add plugin

Register plugins in the toolkit configuration file.

```js
import myplugin from './my-plugin'

/**
 * @type {import('clippium-toolkit').Config}
 */
export default {
	plugins: {
		myPlugin: myplugin(),
	},
}
```

or:

```js
import { defineConfig } from 'clippium-toolkit'
import myplugin from './my-plugin'

export default defineConfig({
	plugins: {
		myPlugin: myplugin(),
	},
})
```

- [Read more](https://clippium.pigeonposse.com/guide/toolkit/api#defineConfig)

### Create a plugin

Define docs and conversion handlers with `createPlugin`.

```js
import { createPlugin } from 'clippium-toolkit'

export default createPlugin( {
	desc: 'My Plugin description',
	// Add documentation command
	docs : {
		fn : async data => {
			// your code
			return ''
		}
	}
	// Add convert commands
	convert : {
		// your convert functions
	}
})
```

- [Read more](https://clippium.pigeonposse.com/guide/toolkit/api#createPlugin)

## Other uses

Use the toolkit programmatically from your own scripts.

### Run cli as a library

Execute the toolkit CLI from Node.js without using the binary.

```js
import { run } from 'clippium-toolkit'

run(process.argv.slice(2))
```

### Run functions

Call the conversion classes directly when you need a single step.

```js
import { Converter } from 'clippium-toolkit'

const converter = new Converter( {
	// your data
} )

await converter.toData( ... )

```

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/clippium-toolkit)
