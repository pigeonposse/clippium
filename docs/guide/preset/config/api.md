# `@clippium/preset-config` - API documentation

## Type Aliases

### Config

```ts
type Config = GetDataConfig;
```

***

### ConfigFileData

```ts
type ConfigFileData = {
[key: string]: any;
  commands?: {
   [key: string]: ConfigFileData;
  };
  flags?: {
   [key: string]: any;
  };
  positionals?: {
   [key: string]: any;
  };
};
```

#### Indexable

```ts
[key: string]: any
```

#### Properties

##### commands?

```ts
commands?: {
[key: string]: ConfigFileData;
};
```

###### Index Signature

```ts
[key: string]: ConfigFileData
```

##### flags?

```ts
flags?: {
[key: string]: any;
};
```

###### Index Signature

```ts
[key: string]: any
```

##### positionals?

```ts
positionals?: {
[key: string]: any;
};
```

###### Index Signature

```ts
[key: string]: any
```

***

### InferConfigFileData

```ts
type InferConfigFileData<T extends ClippiumData> = Satisfies<ConfigFileData, Prettify<_InferConfigFileData<T>>>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* `ClippiumData` |

## Variables

### default

```ts
default: (config: GetDataConfig) => <C>(data: ClippiumFnParameters<C>) => Promise<{
  data?: {
     content:   | ConfigFileData
        | {
      [key: string]: any;
        commands?: ... extends ... ? ... : ...;
        flags?: ... extends ... ? ... : ...;
        positionals?: ... extends ... ? ... : ...;
      };
     parsed: ClippiumParsedArgv<C>;
  } & Omit<GetDataResult<ConfigFileData>, "value">;
  value: {
     commands: { [K in string | number | symbol]: UnionToIntersection<InferCommandsArray<C> extends U[] ? U extends string ? { [k in (...)]?: (...) } : { [k: ...]: ... } : { [k: string]: boolean }>[K] };
     flags: { [K in string | number | symbol]: (InferFlags<C> & { [k: string]: any })[K] };
     positionals: { [K in string | number | symbol]: (InferPositionals<C> & { [k: string]: any })[K] };
  };
}>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | `GetDataConfig` |

#### Returns

\<`C`\>(`data`: `ClippiumFnParameters`\<`C`\>) => `Promise`\<\{
  `data?`: \{
     `content`:   \| [`ConfigFileData`](#configfiledata)
        \| \{
      \[`key`: `string`\]: `any`;
        `commands?`: ... *extends* ... ? ... : ...;
        `flags?`: ... *extends* ... ? ... : ...;
        `positionals?`: ... *extends* ... ? ... : ...;
      \};
     `parsed`: `ClippiumParsedArgv`\<`C`\>;
  \} & `Omit`\<`GetDataResult`\<[`ConfigFileData`](#configfiledata)\>, `"value"`\>;
  `value`: \{
     `commands`: \{ \[K in string \| number \| symbol\]: UnionToIntersection\<InferCommandsArray\<C\> extends U\[\] ? U extends string ? \{ \[k in (...)\]?: (...) \} : \{ \[k: ...\]: ... \} : \{ \[k: string\]: boolean \}\>\[K\] \};
     `flags`: \{ \[K in string \| number \| symbol\]: (InferFlags\<C\> & \{ \[k: string\]: any \})\[K\] \};
     `positionals`: \{ \[K in string \| number \| symbol\]: (InferPositionals\<C\> & \{ \[k: string\]: any \})\[K\] \};
  \};
\}\>
