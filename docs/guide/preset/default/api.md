# `@clippium/preset-default` - API documentation

## Functions

### default()

```ts
function default(config?: Config): Clippium<{
  flags: {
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
}>;
```

A preset to add help and version flags to a clippium app

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config?` | `Config` | The config options |

#### Returns

`Clippium`\<\{
  `flags`: \{
     `help?`: \{
        `alias`: `string`[];
        `desc`: `string`;
        `group`: `string` \| `undefined`;
        `type`: `"boolean"`;
     \};
     `version?`: \{
        `alias`: `string`[];
        `desc`: `string`;
        `group`: `string` \| `undefined`;
        `type`: `"boolean"`;
     \};
  \};
\}\>

- The modified clippium app

#### Example

```ts
import presetDefault from '@clippium/preset-default'
import {Clippium} from 'clippium'
const preset = presetDefault(config)
const cli = new Clippium({
   flags: preset.data.flags
})
cli.fn = async data => {
  await preset.data.fn(data)
}

export default cli
```

***

### getData()

```ts
function getData(config?: Config): {
  flags: {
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
};
```

Get a clippium Data with help and version flags

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config?` | `Config` | The config options |

#### Returns

```ts
{
  flags: {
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
}
```

- The created clippium config

| Name | Type | Default value |
| ------ | ------ | ------ |
| `flags` | \{ `help?`: \{ `alias`: `string`[]; `desc`: `string`; `group`: `string` \| `undefined`; `type`: `"boolean"`; \}; `version?`: \{ `alias`: `string`[]; `desc`: `string`; `group`: `string` \| `undefined`; `type`: `"boolean"`; \}; \} | - |
| `flags.help?` | \{ `alias`: `string`[]; `desc`: `string`; `group`: `string` \| `undefined`; `type`: `"boolean"`; \} | - |
| `flags.help.alias` | `string`[] | - |
| `flags.help.desc` | `string` | `'Show help'` |
| `flags.help.group` | `string` \| `undefined` | - |
| `flags.help.type` | `"boolean"` | `'boolean'` |
| `flags.version?` | \{ `alias`: `string`[]; `desc`: `string`; `group`: `string` \| `undefined`; `type`: `"boolean"`; \} | - |
| `flags.version.alias` | `string`[] | - |
| `flags.version.desc` | `string` | `'Show version'` |
| `flags.version.group` | `string` \| `undefined` | - |
| `flags.version.type` | `"boolean"` | `'boolean'` |
