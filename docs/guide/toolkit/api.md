# `clippium-toolkit` - API documentation

## Classes

### Add

#### Constructors

##### Constructor

```ts
new Add(data: FnData<ClippiumData>, plugins?: Plugins): Add;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `FnData`\<`ClippiumData`\> |
| `plugins?` | [`Plugins`](#plugins) |

###### Returns

[`Add`](#add)

#### Methods

##### generate()

```ts
generate(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

***

### Converter

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-plugins"></a> `Plugins` *extends* \{ \[`k`: `string`\]: \{ `convert?`: \{ `fromData?`: `Prettify`\<`PluginCmdSharedOpts` & \{ `flags?`: `From`; `fn`: (`utils`: `PluginUtils`\<`From`\> & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; \}\>; `toData?`: `Prettify`\<`PluginCmdSharedOpts` & \{ `flags?`: `To`; `fn`: (`utils`: `PluginUtils`\<`To`\> & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; \}\>; \}; `desc?`: `string`; `docs?`: `Prettify`\<`PluginCmdSharedOpts` & \{ `flags?`: `Docs`; `fn`: (`utils`: `PluginUtils`\<`Docs`\> & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; \}\>; `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `more?`: `string`; \}; \} |

#### Constructors

##### Constructor

```ts
new Converter<Plugins extends {
[k: string]: {
  convert?: {
     fromData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: any;
        fn: (utils: {
           flags:   | {
            [key: ...]: ...;
            }
              | {
            [key: ...]: ...;
            };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => ...;
              getVersion: () => ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: ClippiumData;
        }) => Promise<string>;
        more?: string;
     };
     toData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: any;
        fn: (utils: {
           flags:   | {
            [key: ...]: ...;
            }
              | {
            [key: ...]: ...;
            };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => ...;
              getVersion: () => ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: string;
        }) => Promise<ClippiumData>;
        more?: string;
     };
  };
  desc?: string;
  docs?: {
     examples?: {
        desc: string;
        value: string;
     }[];
     flags?: any;
     fn: (utils: {
        flags:   | {
         [key: string]: any;
         }
           | {
         [key: string]: any;
         };
        utils: {
           argv: Argv;
           config: ClippiumConfig;
           data: ClippiumData;
           getHelp: () => string;
           getVersion: () => string | undefined;
           parsedArgv: ParsedArgv;
        };
      } & {
        input: ClippiumData;
     }) => Promise<string>;
     more?: string;
  };
  examples?: {
     desc: string;
     value: string;
  }[];
  more?: string;
};
}>(plugins: Plugins, fnData: FnData<ClippiumData>): Converter<Plugins>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `plugins` | `Plugins` |
| `fnData` | `FnData`\<`ClippiumData`\> |

###### Returns

[`Converter`](#converter)\<`Plugins`\>

#### Methods

##### fromData()

```ts
fromData(key: string): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`Promise`\<`void`\>

##### toData()

```ts
toData(key: string): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`Promise`\<`void`\>

##### toDataSchema()

```ts
toDataSchema(key: string): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`Promise`\<`void`\>

***

### Docs

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-plugins-1"></a> `Plugins` *extends* \{ \[`k`: `string`\]: \{ `convert?`: \{ `fromData?`: `Prettify`\<`PluginCmdSharedOpts` & \{ `flags?`: `From`; `fn`: (`utils`: `PluginUtils`\<`From`\> & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; \}\>; `toData?`: `Prettify`\<`PluginCmdSharedOpts` & \{ `flags?`: `To`; `fn`: (`utils`: `PluginUtils`\<`To`\> & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; \}\>; \}; `desc?`: `string`; `docs?`: `Prettify`\<`PluginCmdSharedOpts` & \{ `flags?`: `Docs`; `fn`: (`utils`: `PluginUtils`\<`Docs`\> & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; \}\>; `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `more?`: `string`; \}; \} |

#### Constructors

##### Constructor

```ts
new Docs<Plugins extends {
[k: string]: {
  convert?: {
     fromData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: any;
        fn: (utils: {
           flags:   | {
            [key: ...]: ...;
            }
              | {
            [key: ...]: ...;
            };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => ...;
              getVersion: () => ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: ClippiumData;
        }) => Promise<string>;
        more?: string;
     };
     toData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: any;
        fn: (utils: {
           flags:   | {
            [key: ...]: ...;
            }
              | {
            [key: ...]: ...;
            };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => ...;
              getVersion: () => ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: string;
        }) => Promise<ClippiumData>;
        more?: string;
     };
  };
  desc?: string;
  docs?: {
     examples?: {
        desc: string;
        value: string;
     }[];
     flags?: any;
     fn: (utils: {
        flags:   | {
         [key: string]: any;
         }
           | {
         [key: string]: any;
         };
        utils: {
           argv: Argv;
           config: ClippiumConfig;
           data: ClippiumData;
           getHelp: () => string;
           getVersion: () => string | undefined;
           parsedArgv: ParsedArgv;
        };
      } & {
        input: ClippiumData;
     }) => Promise<string>;
     more?: string;
  };
  examples?: {
     desc: string;
     value: string;
  }[];
  more?: string;
};
}>(plugins: Plugins, fnData: FnData<ClippiumData>): Docs<Plugins>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `plugins` | `Plugins` |
| `fnData` | `FnData`\<`ClippiumData`\> |

###### Returns

[`Docs`](#docs)\<`Plugins`\>

#### Methods

##### run()

```ts
run(key: string): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`Promise`\<`void`\>

***

### ESMFunctions

#### Implements

- `CreateInterface`

#### Constructors

##### Constructor

```ts
new ESMFunctions(): ESMFunctions;
```

###### Returns

[`ESMFunctions`](#esmfunctions)

#### Methods

##### convertToData()

```ts
convertToData(i: Input, opts?: {
  name?: string;
}): Promise<ClippiumData>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `Input` |
| `opts?` | \{ `name?`: `string`; \} |
| `opts.name?` | `string` |

###### Returns

`Promise`\<`ClippiumData`\>

###### Implementation of

`CreateInterface.convertToData`

***

### GraphQL

#### Implements

- `CreateInterface`

#### Constructors

##### Constructor

```ts
new GraphQL(): GraphQL;
```

###### Returns

[`GraphQL`](#graphql)

#### Methods

##### convertFromData()

```ts
convertFromData(input: ClippiumData, _opts?: {
  output?: string;
}): Promise<string>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `ClippiumData` |
| `_opts?` | \{ `output?`: `string`; \} |
| `_opts.output?` | `string` |

###### Returns

`Promise`\<`string`\>

###### Implementation of

`CreateInterface.convertFromData`

***

### Init

#### Constructors

##### Constructor

```ts
new Init(data: FnData<ClippiumData>, plugins?: Plugins): Init;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `FnData`\<`ClippiumData`\> |
| `plugins?` | [`Plugins`](#plugins) |

###### Returns

[`Init`](#init)

#### Methods

##### generate()

```ts
generate(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

***

### JSONSchemaGeneric

#### Implements

- `CreateInterface`

#### Constructors

##### Constructor

```ts
new JSONSchemaGeneric(): JSONSchemaGeneric;
```

###### Returns

[`JSONSchemaGeneric`](#jsonschemageneric)

#### Methods

##### convertFromData()

```ts
convertFromData(input: ClippiumData, opts?: {
  output?: string;
  type?: SchemaType;
}): Promise<string>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `ClippiumData` |
| `opts?` | \{ `output?`: `string`; `type?`: `SchemaType`; \} |
| `opts.output?` | `string` |
| `opts.type?` | `SchemaType` |

###### Returns

`Promise`\<`string`\>

###### Implementation of

`CreateInterface.convertFromData`

##### convertToData()

```ts
convertToData(i: Input): Promise<ClippiumData>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `Input` |

###### Returns

`Promise`\<`ClippiumData`\>

###### Implementation of

`CreateInterface.convertToData`

***

### Markdown

#### Constructors

##### Constructor

```ts
new Markdown(): Markdown;
```

###### Returns

[`Markdown`](#markdown)

#### Methods

##### getDocs()

```ts
getDocs(input: ClippiumData, opts?: DocsConfig): Promise<string>;
```

Retrieves and processes documentation data from the given ClippiumData input.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `input` | `ClippiumData` | The ClippiumData object that contains the documentation data. |
| `opts?` | `DocsConfig` | Optional configuration for the documentation. |

###### Returns

`Promise`\<`string`\>

A promise that resolves to a string representing the processed documentation.

***

### OpenAPI

#### Implements

- `CreateInterface`

#### Constructors

##### Constructor

```ts
new OpenAPI(): OpenAPI;
```

###### Returns

[`OpenAPI`](#openapi)

#### Methods

##### convertFromData()

```ts
convertFromData(input: ClippiumData, opts?: {
  openapiVersion?: string;
  output?: string;
}): Promise<string>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `ClippiumData` |
| `opts?` | \{ `openapiVersion?`: `string`; `output?`: `string`; \} |
| `opts.openapiVersion?` | `string` |
| `opts.output?` | `string` |

###### Returns

`Promise`\<`string`\>

###### Implementation of

`CreateInterface.convertFromData`

##### convertToData()

```ts
convertToData(i: Input, opts?: ParserOptions): Promise<ClippiumData>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `Input` |
| `opts?` | `ParserOptions` |

###### Returns

`Promise`\<`ClippiumData`\>

###### Implementation of

`CreateInterface.convertToData`

##### validate()

```ts
validate(i: any): Promise<JSONSchema7>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `any` |

###### Returns

`Promise`\<`JSONSchema7`\>

***

### Postman

#### Implements

- `CreateInterface`

#### Constructors

##### Constructor

```ts
new Postman(): Postman;
```

###### Returns

[`Postman`](#postman)

#### Methods

##### convertFromData()

```ts
convertFromData(input: ClippiumData, opts?: {
  output?: string;
}): Promise<string>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `ClippiumData` |
| `opts?` | \{ `output?`: `string`; \} |
| `opts.output?` | `string` |

###### Returns

`Promise`\<`string`\>

###### Implementation of

`CreateInterface.convertFromData`

##### convertToData()

```ts
convertToData(i: Input): Promise<ClippiumData>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `Input` |

###### Returns

`Promise`\<`ClippiumData`\>

###### Implementation of

`CreateInterface.convertToData`

***

### TypeScript

#### Implements

- `CreateInterface`

#### Constructors

##### Constructor

```ts
new TypeScript(): TypeScript;
```

###### Returns

[`TypeScript`](#typescript)

#### Methods

##### convertFromData()

```ts
convertFromData(i: ClippiumData, opts: {
  asConst?: boolean;
  type?: string;
}): Promise<string>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `ClippiumData` |
| `opts` | \{ `asConst?`: `boolean`; `type?`: `string`; \} |
| `opts.asConst?` | `boolean` |
| `opts.type?` | `string` |

###### Returns

`Promise`\<`string`\>

###### Implementation of

`CreateInterface.convertFromData`

##### convertToData()

```ts
convertToData(i: Input, opts: {
  tsconfig?: string;
  type: string;
}): Promise<ClippiumData>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `i` | `Input` |
| `opts` | \{ `tsconfig?`: `string`; `type`: `string`; \} |
| `opts.tsconfig?` | `string` |
| `opts.type` | `string` |

###### Returns

`Promise`\<`ClippiumData`\>

###### Implementation of

`CreateInterface.convertToData`

## Functions

### convertFromData()

```ts
function convertFromData(opts: {
  flags?: PluginFlags;
  input: ClippiumData;
  key: string;
  plugins: Plugins;
  utils?: unknown;
}): Promise<string>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | \{ `flags?`: `PluginFlags`; `input`: `ClippiumData`; `key`: `string`; `plugins`: [`Plugins`](#plugins); `utils?`: `unknown`; \} |
| `opts.flags?` | `PluginFlags` |
| `opts.input` | `ClippiumData` |
| `opts.key` | `string` |
| `opts.plugins` | [`Plugins`](#plugins) |
| `opts.utils?` | `unknown` |

#### Returns

`Promise`\<`string`\>

***

### convertToData()

```ts
function convertToData(opts: {
  flags?: PluginFlags;
  input: string;
  key: string;
  plugins: Plugins;
  utils?: unknown;
}): Promise<ClippiumData>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | \{ `flags?`: `PluginFlags`; `input`: `string`; `key`: `string`; `plugins`: [`Plugins`](#plugins); `utils?`: `unknown`; \} |
| `opts.flags?` | `PluginFlags` |
| `opts.input` | `string` |
| `opts.key` | `string` |
| `opts.plugins` | [`Plugins`](#plugins) |
| `opts.utils?` | `unknown` |

#### Returns

`Promise`\<`ClippiumData`\>

***

### createPlugin()

```ts
function createPlugin<To extends Flags$2 | undefined, From extends Flags$2 | undefined, Docs extends Flags$2 | undefined>(plugin: {
  convert?: {
     fromData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: From;
        fn: (utils: {
           flags: { [K in string | number | symbol]: ((...) & (...))[K] };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => string;
              getVersion: () => ... | ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: ClippiumData;
        }) => Promise<string>;
        more?: string;
     };
     toData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: To;
        fn: (utils: {
           flags: { [K in string | number | symbol]: ((...) & (...))[K] };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => string;
              getVersion: () => ... | ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: string;
        }) => Promise<ClippiumData>;
        more?: string;
     };
  };
  desc?: string;
  docs?: {
     examples?: {
        desc: string;
        value: string;
     }[];
     flags?: Docs;
     fn: (utils: {
        flags: { [K in string | number | symbol]: (_InferedFlags<{ flags: ... }> & { [k: string]: any })[K] };
        utils: {
           argv: Argv;
           config: ClippiumConfig;
           data: ClippiumData;
           getHelp: () => string;
           getVersion: () => string | undefined;
           parsedArgv: ParsedArgv;
        };
      } & {
        input: ClippiumData;
     }) => Promise<string>;
     more?: string;
  };
  examples?: {
     desc: string;
     value: string;
  }[];
  more?: string;
}): {
  convert?: {
     fromData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: From;
        fn: (utils: {
           flags: { [K in string | number | symbol]: ((...) & (...))[K] };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => string;
              getVersion: () => ... | ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: ClippiumData;
        }) => Promise<string>;
        more?: string;
     };
     toData?: {
        examples?: {
           desc: string;
           value: string;
        }[];
        flags?: To;
        fn: (utils: {
           flags: { [K in string | number | symbol]: ((...) & (...))[K] };
           utils: {
              argv: Argv;
              config: ClippiumConfig;
              data: ClippiumData;
              getHelp: () => string;
              getVersion: () => ... | ...;
              parsedArgv: ParsedArgv;
           };
         } & {
           input: string;
        }) => Promise<ClippiumData>;
        more?: string;
     };
  };
  desc?: string;
  docs?: {
     examples?: {
        desc: string;
        value: string;
     }[];
     flags?: Docs;
     fn: (utils: {
        flags: { [K in string | number | symbol]: (_InferedFlags<{ flags: ... }> & { [k: string]: any })[K] };
        utils: {
           argv: Argv;
           config: ClippiumConfig;
           data: ClippiumData;
           getHelp: () => string;
           getVersion: () => string | undefined;
           parsedArgv: ParsedArgv;
        };
      } & {
        input: ClippiumData;
     }) => Promise<string>;
     more?: string;
  };
  examples?: {
     desc: string;
     value: string;
  }[];
  more?: string;
};
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-to-1"></a> `To` *extends* `Flags$2` \| `undefined` |
| <a id="type-parameter-from-1"></a> `From` *extends* `Flags$2` \| `undefined` |
| <a id="type-parameter-docs-1"></a> `Docs` *extends* `Flags$2` \| `undefined` |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `plugin` | \{ `convert?`: \{ `fromData?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `From`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \}; `toData?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `To`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; `more?`: `string`; \}; \}; `desc?`: `string`; `docs?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `Docs`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: (\_InferedFlags\<\{ flags: ... \}\> & \{ \[k: string\]: any \})\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => `string` \| `undefined`; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \}; `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `more?`: `string`; \} | - |
| `plugin.convert?` | \{ `fromData?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `From`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \}; `toData?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `To`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; `more?`: `string`; \}; \} | Convert function for plugin |
| `plugin.convert.fromData?` | \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `From`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \} | - |
| `plugin.convert.fromData.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `plugin.convert.fromData.flags?` | `From` | Add custom flags for use in plugin command |
| `plugin.convert.fromData.fn` | (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\> | - |
| `plugin.convert.fromData.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |
| `plugin.convert.toData?` | \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `To`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; `more?`: `string`; \} | - |
| `plugin.convert.toData.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `plugin.convert.toData.flags?` | `To` | Add custom flags for use in plugin command |
| `plugin.convert.toData.fn` | (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\> | - |
| `plugin.convert.toData.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |
| `plugin.desc?` | `string` | Plugin description |
| `plugin.docs?` | \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `Docs`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: (\_InferedFlags\<\{ flags: ... \}\> & \{ \[k: string\]: any \})\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => `string` \| `undefined`; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \} | Docs function for plugin |
| `plugin.docs.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `plugin.docs.flags?` | `Docs` | Add custom flags for use in plugin command |
| `plugin.docs.fn` | (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: (\_InferedFlags\<\{ flags: ... \}\> & \{ \[k: string\]: any \})\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => `string` \| `undefined`; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\> | - |
| `plugin.docs.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |
| `plugin.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `plugin.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |

#### Returns

| Name | Type | Description |
| ------ | ------ | ------ |
| `convert?` | \{ `fromData?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `From`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \}; `toData?`: \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `To`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; `more?`: `string`; \}; \} | Convert function for plugin |
| `convert.fromData?` | \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `From`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \} | - |
| `convert.fromData.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `convert.fromData.flags?` | `From` | Add custom flags for use in plugin command |
| `convert.fromData.fn()` | (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\> | - |
| `convert.fromData.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |
| `convert.toData?` | \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `To`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\>; `more?`: `string`; \} | - |
| `convert.toData.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `convert.toData.flags?` | `To` | Add custom flags for use in plugin command |
| `convert.toData.fn()` | (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: ((...) & (...))\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => ... \| ...; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `string`; \}) => `Promise`\<`ClippiumData`\> | - |
| `convert.toData.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |
| `desc?` | `string` | Plugin description |
| `docs?` | \{ `examples?`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags?`: `Docs`; `fn`: (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: (\_InferedFlags\<\{ flags: ... \}\> & \{ \[k: string\]: any \})\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => `string` \| `undefined`; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\>; `more?`: `string`; \} | Docs function for plugin |
| `docs.examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `docs.flags?` | `Docs` | Add custom flags for use in plugin command |
| `docs.fn()` | (`utils`: \{ `flags`: \{ \[K in string \| number \| symbol\]: (\_InferedFlags\<\{ flags: ... \}\> & \{ \[k: string\]: any \})\[K\] \}; `utils`: \{ `argv`: `Argv`; `config`: `ClippiumConfig`; `data`: `ClippiumData`; `getHelp`: () => `string`; `getVersion`: () => `string` \| `undefined`; `parsedArgv`: `ParsedArgv`; \}; \} & \{ `input`: `ClippiumData`; \}) => `Promise`\<`string`\> | - |
| `docs.more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |
| `examples?` | \{ `desc`: `string`; `value`: `string`; \}[] | Examples of the command |
| `more?` | `string` | Extra Information about the command. Used for documentation purposes **Examples** `"See `$0 man` for more information"` `"Bugs: https://github.com/clippium/clippium/issues"` |

***

### defineConfig()

```ts
function defineConfig<C extends Config>(config: C): C;
```

Defines and returns the provided configuration object.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-c"></a> `C` *extends* [`Config`](#config) | Must extend from Config. |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config` | `C` | The configuration object to define. |

#### Returns

`C`

- Returns the provided configuration object.

***

### getConverters()

```ts
function getConverters(plugins: Plugins): string[];
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `plugins` | [`Plugins`](#plugins) |

#### Returns

`string`[]

***

### run()

```ts
function run(args: string[]): Promise<void>;
```

The main function to run the CLI.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `args` | `string`[] | The argument vector array. |

#### Returns

`Promise`\<`void`\>

- Resolves when the function has finished.

## Type Aliases

### AnyPlugin

```ts
type AnyPlugin = Plugin<Any, Any, Any>;
```

***

### Config

```ts
type Config = {
  plugin: Plugins;
};
```

#### Properties

##### plugin

```ts
plugin: Plugins;
```

Set plugins for clippium toolkit

***

### Plugin

```ts
type Plugin<To extends ClippiumData["flags"], From extends ClippiumData["flags"], Docs extends ClippiumData["flags"]> = Prettify<PluginCmdSharedOpts & {
  convert?: {
     fromData?: Prettify<PluginCmdSharedOpts & {
        flags?: From;
        fn: (utils: PluginUtils<From> & {
           input: ClippiumData;
        }) => Promise<string>;
     }>;
     toData?: Prettify<PluginCmdSharedOpts & {
        flags?: To;
        fn: (utils: PluginUtils<To> & {
           input: string;
        }) => Promise<ClippiumData>;
     }>;
  };
  desc?: string;
  docs?: Prettify<PluginCmdSharedOpts & {
     flags?: Docs;
     fn: (utils: PluginUtils<Docs> & {
        input: ClippiumData;
     }) => Promise<string>;
  }>;
}>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-to"></a> `To` *extends* `ClippiumData`\[`"flags"`\] |
| <a id="type-parameter-from"></a> `From` *extends* `ClippiumData`\[`"flags"`\] |
| <a id="type-parameter-docs"></a> `Docs` *extends* `ClippiumData`\[`"flags"`\] |

***

### Plugins

```ts
type Plugins = Record<string, AnyPlugin>;
```

## Variables

### cli

```ts
const cli: Clippium<{
  commands: {
     add: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
        flags: {
           desc: {
              desc: string;
              type: "string";
           };
           export: {
              desc: string;
              type: "string";
           };
           from: {
              desc: string;
              type: "string";
           };
           input: {
              alias: string[];
              desc: string;
              type: "string";
           };
           name: {
              alias: string[];
              desc: string;
              type: "string";
           };
           "non-interactive": {
              desc: string;
              type: "boolean";
           };
           output: {
              alias: string[];
              desc: string;
              type: "string";
           };
           "project-version": {
              desc: string;
              type: "string";
           };
           tsconfig: {
              desc: string;
              type: "string";
           };
           type: {
              desc: string;
              type: "string";
           };
        };
     };
     convert: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
     };
     docs: {
        desc: string;
     };
     init: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
        flags: {
           desc: {
              desc: string;
              type: "string";
           };
           export: {
              desc: string;
              type: "string";
           };
           from: {
              desc: string;
              type: "string";
           };
           input: {
              alias: string[];
              desc: string;
              type: "string";
           };
           installer: {
              choices: ("none" | "deno" | "bun" | "npm" | "pnpm" | "yarn")[];
              desc: string;
              type: "choices";
           };
           name: {
              alias: string[];
              desc: string;
              type: "string";
           };
           "non-interactive": {
              desc: string;
              type: "boolean";
           };
           openEditor: {
              choices: ("none" | "code" | "subl" | "webstorm")[];
              desc: string;
              type: "choices";
           };
           output: {
              alias: string[];
              desc: string;
              type: "string";
           };
           template: {
              choices: ("js" | "ts")[];
              desc: string;
              type: "choices";
           };
           tsconfig: {
              desc: string;
              type: "string";
           };
           type: {
              desc: string;
              type: "string";
           };
        };
     };
  };
  flags: {
     config: {
        alias: string[];
        desc: string;
        group: string;
        type: "string";
     };
     help?: {
        alias: string[];
        desc: string;
        group: string | undefined;
        type: "boolean";
     };
     version?: {
        alias: string[];
        desc: string;
        group: string | undefined;
        type: "boolean";
     };
  };
  name: string;
  version: string;
}>;
```

***

### JSONSchemaGneneric

```ts
const JSONSchemaGneneric: typeof JSONSchemaGeneric = JSONSchemaGeneric;
```
