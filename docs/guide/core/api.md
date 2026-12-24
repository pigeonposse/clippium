# `clippium` - API documentation

## Classes

### Clippium

The main class.
Used for create command line interfaces (CLIs).

#### Example

```ts
const cli = new Clippium( data )
cli.fn = async data => {
  // do something
}
await cli.run( process.argv.slice( 2 ) )
```

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-c"></a> `C` *extends* [`ClippiumData`](#clippiumdata) | Must extend from ClippiumData |

#### Constructors

##### Constructor

```ts
new Clippium<C extends ClippiumData>(data: C, config?: ClippiumConfig): Clippium<C>;
```

Construct a new Clippium instance.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `C` | ClippiumData containing information about the commands and flags |
| `config?` | [`ClippiumConfig`](#clippiumconfig) | Clippium configuration options |

###### Returns

[`Clippium`](#clippium)\<`C`\>

#### Methods

##### getHelp()

```ts
getHelp(argv: Argv): string;
```

Generate a help string based on the current Clippium data and provided arguments.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `argv` | `Argv` | The argument vector array. |

###### Returns

`string`

- The formatted help string.

##### getVersion()

```ts
getVersion(): string | undefined;
```

Retrieve the version information from the Clippium data.

###### Returns

`string` \| `undefined`

- The version string, or undefined if not set.

##### parse()

```ts
parse(argv: Argv): Parsed<C>;
```

Parse the given Argv and return the parsed data.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `argv` | `Argv` | Argv array |

###### Returns

[`Parsed`](#parsed)\<`C`\>

- Parsed data

##### run()

```ts
run(argv: Argv): Promise<void>;
```

Parse the given Argv and run the function with the parsed data.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `argv` | `Argv` | Argv array |

###### Returns

`Promise`\<`void`\>

- Resolves when the function has finished

##### validate()

```ts
validate(data: FnData<C>): ParsedWithValidation<C>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `FnData`\<`C`\> |

###### Returns

`ParsedWithValidation`\<`C`\>

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-config"></a> `config` | [`ClippiumConfig`](#clippiumconfig) | Clippium configuration options |
| <a id="property-data"></a> `data` | `C` | ClippiumData containing information about the commands and flags |
| <a id="property-fn"></a> `fn` | (`data`: `FnData`\<`C`\>) => `void` \| `Promise`\<`void`\> | - |

***

### HelpFormatter

#### Constructors

##### Constructor

```ts
new HelpFormatter(settings?: HelpFormatterConfig): HelpFormatter;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `settings?` | [`HelpFormatterConfig`](#helpformatterconfig) |

###### Returns

[`HelpFormatter`](#helpformatter)

#### Methods

##### setAll()

```ts
setAll(data: ClippiumData): string;
```

Return a string with the formatted help message.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`ClippiumData`](#clippiumdata) | \{ClippiumData\} The data to format. |

###### Returns

`string`

The formatted help message.

##### setChoicesBadge()

```ts
setChoicesBadge(value: (string | number)[]): string | undefined;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | (`string` \| `number`)[] |

###### Returns

`string` \| `undefined`

##### setCommands()

```ts
setCommands(__namedParameters: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

##### setDefaultBadge()

```ts
setDefaultBadge(value: 
  | string
  | number
  | boolean
  | StringType
  | (string | number)[]
  | Record<string, unknown>
  | undefined): string | undefined;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | \| `string` \| `number` \| `boolean` \| `StringType` \| (`string` \| `number`)[] \| `Record`\<`string`, `unknown`\> \| `undefined` |

###### Returns

`string` \| `undefined`

##### setDeprecatedBadge()

```ts
setDeprecatedBadge(value: string | boolean | undefined): string | undefined;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` \| `boolean` \| `undefined` |

###### Returns

`string` \| `undefined`

##### setExamples()

```ts
setExamples(__namedParameters: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

##### setFlags()

```ts
setFlags(__namedParameters: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

##### setInfo()

```ts
setInfo(__namedParameters: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

##### setMore()

```ts
setMore(data: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

##### setOptionValue()

```ts
setOptionValue(key: string, alias?: string[]): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |
| `alias?` | `string`[] |

###### Returns

`string`

##### setPositionals()

```ts
setPositionals(__namedParameters: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

##### setRequiredBadge()

```ts
setRequiredBadge(value: boolean | undefined): string | undefined;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `boolean` \| `undefined` |

###### Returns

`string` \| `undefined`

##### setTitle()

```ts
setTitle(title: string): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `title` | `string` |

###### Returns

`string`

##### setUsage()

```ts
setUsage(data: ClippiumData): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ClippiumData`](#clippiumdata) |

###### Returns

`string`

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-settings"></a> `settings` | `Required`\<`Omit`\<[`HelpFormatterConfig`](#helpformatterconfig), `"strings"` \| `"theme"`\>\> & \{ `strings`: \{ `choices`: `string`; `command`: `string`; `commandsTitle`: `string`; `default`: `string`; `deprecated`: `string`; `deprecatedReason`: `string`; `examplesTitle`: `string`; `flags`: `string`; `flagsTitle`: `string`; `group`: `string`; `more`: `string`; `positionalsTitle`: `string`; `required`: `string`; `usage`: `string`; \}; `theme?`: [`HelpFormatterTheme`](#helpformattertheme); \} |

## Functions

### defineData()

```ts
function defineData<C extends ClippiumData>(data: C): C;
```

A type assertion function that allows you to define a ClippiumData object
with the correct type parameters.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-c-1"></a> `C` *extends* [`ClippiumData`](#clippiumdata) |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `C` | The Clippium Data object |

#### Returns

`C`

- The Clippium Data object

#### Example

```ts
const data = defineData({
  name: 'my-cli',
  commands: {
    hello: {
      desc: 'Say hello',
      flags: {
        name: {
          type: 'string',
          desc: 'Your name',
        },
      },
    },
  },
})
```

***

### getHelp()

```ts
function getHelp<D extends ClippiumData>(opts: HelpOptions<D>): string;
```

Generate help string based on the given ClippiumData and Argv.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-d-1"></a> `D` *extends* [`ClippiumData`](#clippiumdata) |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | `HelpOptions`\<`D`\> | Options |

#### Returns

`string`

- Help string

***

### hideBin()

```ts
function hideBin(args: Argv): string[];
```

Return the given Argv array, but without the first two elements which are generally
the node and script names.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `args` | `Argv` | Argv array |

#### Returns

`string`[]

- Argv array without the first two elements

#### Example

```ts
import process from 'node:process'
const args = hideBin( process.argv )
```

***

### parse()

```ts
function parse<D extends ClippiumData>(opts: ParseOptions<D>): Parsed<D>;
```

Parse the given Argv and return the parsed data.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-d-2"></a> `D` *extends* [`ClippiumData`](#clippiumdata) | extends ClippiumData |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | `ParseOptions`\<`D`\> | Options |

#### Returns

[`Parsed`](#parsed)\<`D`\>

- Parsed data

***

### parseAndValidate()

```ts
function parseAndValidate<D extends ClippiumData>(opts: ParseAndValidate<D>): ParsedWithValidation<D>;
```

Parse the given Argv and validate the parsed data against the given ClippiumData.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-d-3"></a> `D` *extends* [`ClippiumData`](#clippiumdata) | extends ClippiumData |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | `ParseAndValidate`\<`D`\> | Options |

#### Returns

`ParsedWithValidation`\<`D`\>

- Result of the validation

#### Example

```ts
import { parseAndValidate, defineData, withValidation } from 'clippium'
import process from 'node:process'

const data = defineData( withValidation({ ... }) )
const argv = process.argv.slice( 2 )

const validated = parseAndValidate( { data, argv } )
```

***

### validate()

```ts
function validate<D extends ClippiumData>(opts: ValidateOptions<D>): ParsedWithValidation<D>;
```

Validate the parsed data against the given ClippiumData.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-d-4"></a> `D` *extends* [`ClippiumData`](#clippiumdata) | extends ClippiumData |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | `ValidateOptions`\<`D`\> | Options |

#### Returns

`ParsedWithValidation`\<`D`\>

- Result of the validation

#### Example

```ts
import { parse, validate } from 'clippium'
import process from 'node:process'

const data = defineData( {...} )
const argv = process.argv.slice( 2 )
const parsed = parse( { data, argv } )
const validated = validate( { data, parsed } )
```

***

### withValidation()

```ts
function withValidation<C extends 
  | ClippiumData
  | WithValidation<ClippiumData>>(data: C): C;
```

Return the same data, but with validation enabled.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-c-2"></a> `C` *extends* \| [`ClippiumData`](#clippiumdata) \| `WithValidation`\<[`ClippiumData`](#clippiumdata)\> | Must extend from ClippiumData |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `C` | Clippium data |

#### Returns

`C`

- The same data, but with validation enabled

#### Example

```ts
import { withValidation, validate, parse } from 'clippium'

const cli = new Clippium( withValidation( data ) )

cli.fn = async data => {
    const {flags} = validate( data );
    if(flags.help) return console.log( data.utils.getHelp() )
}
export default cli
```

## Type Aliases

### ClippiumConfig

```ts
type ClippiumConfig = {
  error?: {
     on?: (data: {
        error: Error;
     }) => void;
  };
  help?: PartialDeep<HelpConfig>;
  validate?: ValidateSettings;
};
```

#### Properties

##### error?

```ts
error?: {
  on?: (data: {
     error: Error;
  }) => void;
};
```

Configuration for the error output

###### on?

```ts
on?: (data: {
  error: Error;
}) => void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | \{ `error`: `Error`; \} |
| `data.error` | `Error` |

###### Returns

`void`

##### help?

```ts
help?: PartialDeep<HelpConfig>;
```

Configuration for the help output

##### validate?

```ts
validate?: ValidateSettings;
```

Configuration for the validation process

***

### ClippiumData

```ts
type ClippiumData = {
  desc?: string;
  name?: string;
  version?: string;
} & CommandOptions;
```

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `desc?` | `string` | Description of the CLI |
| `name?` | `string` | Name of the CLI |
| `version?` | `string` | Version of the CLI |

***

### HelpFormatterConfig

```ts
type HelpFormatterConfig = {
  indent?: string;
  separator?: string;
  strings?: Partial<HelpFormatterStrings>;
  theme?: HelpFormatterTheme;
};
```

#### Properties

##### indent?

```ts
indent?: string;
```

Indent for sections

##### separator?

```ts
separator?: string;
```

##### strings?

```ts
strings?: Partial<HelpFormatterStrings>;
```

Strings to use

###### Example

```ts
{
	 *   flagsTitle       : 'Flags:',
	 *   commandsTitle    : 'Commands:',
	 * }
```

##### theme?

```ts
theme?: HelpFormatterTheme;
```

Optional color/styling functions applied to help output

***

### HelpFormatterTheme

```ts
type HelpFormatterTheme = {
  bin?: (value: string) => string;
  commands?: (value: string) => string;
  desc?: (value: string) => string;
  examples?: (value: string) => string;
  flags?: (value: string) => string;
  name?: (value: string) => string;
  positionals?: (value: string) => string;
  sectionDesc?: (value: string) => string;
  sectionsProps?: (value: string) => string;
  sectionTitle?: (value: string) => string;
  title?: (value: string) => string;
  version?: (value: string) => string;
};
```

#### Properties

##### bin?

```ts
bin?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### commands?

```ts
commands?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### desc?

```ts
desc?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### examples?

```ts
examples?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### flags?

```ts
flags?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### name?

```ts
name?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### positionals?

```ts
positionals?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### sectionDesc?

```ts
sectionDesc?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### sectionsProps?

```ts
sectionsProps?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### sectionTitle?

```ts
sectionTitle?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### title?

```ts
title?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

##### version?

```ts
version?: (value: string) => string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

###### Returns

`string`

***

### InferFlag

```ts
type InferFlag<T extends Flag> = InferOption<T>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* `Flag` |

***

### InferPositional

```ts
type InferPositional<T extends Positional> = InferOption<T>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t-1"></a> `T` *extends* `Positional` |

***

### InferPositionals

```ts
type InferPositionals<T extends ClippiumData> = T["commands"] extends Record<string, ClippiumData> ? MergeIntersectingProps<_InferedPositionals<T>, UnionToIntersection<{ [K in keyof T["commands"]]: _InferedPositionals<T["commands"][K]> }[keyof T["commands"]]>> : _InferedPositionals<T>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t-2"></a> `T` *extends* [`ClippiumData`](#clippiumdata) |

***

### Parsed

```ts
type Parsed<D extends ClippiumData> = Prettify<ParsedData<D>> & {
  raw: ParsedArgv;
};
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-d"></a> `D` *extends* [`ClippiumData`](#clippiumdata) |

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `raw` | `ParsedArgv` |

***

### ParsedStrict

```ts
type ParsedStrict<T extends ClippiumData> = StripIndexSignature<Parsed<T>>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t-3"></a> `T` *extends* [`ClippiumData`](#clippiumdata) |
