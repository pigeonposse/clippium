# `@clippium/updater` - API documentation

## Classes

### Updater

#### Constructors

##### Constructor

```ts
new Updater(userOpts: Options): Updater;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userOpts` | [`Options`](#options) |

###### Returns

[`Updater`](#updater)

#### Methods

##### get()

```ts
get(): Promise<UpdateData | undefined>;
```

Get updater data if a new version is available

###### Returns

`Promise`\<[`UpdateData`](#updatedata) \| `undefined`\>

- Updater data

##### notify()

```ts
notify(cb?: (data: UpdateData) => void | Promise<void>): Promise<void>;
```

Notify if a new version is available

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `cb?` | (`data`: [`UpdateData`](#updatedata)) => `void` \| `Promise`\<`void`\> | Callback |

###### Returns

`Promise`\<`void`\>

##### run()

```ts
run(): Promise<void>;
```

Run updater on exit

###### Returns

`Promise`\<`void`\>

## Type Aliases

### Options

```ts
type Options = {
  latestVersion?: string;
  name: string;
  prefix?: string;
  quiet?: boolean;
  ttl?: number;
  version: string;
};
```

#### Properties

##### latestVersion?

```ts
latestVersion?: string;
```

latest version to check

###### Default

```ts
'latest'
```

##### name

```ts
name: string;
```

Package name

##### prefix?

```ts
prefix?: string;
```

Cache prefix

###### Default

```ts
'clippium-updater'
```

##### quiet?

```ts
quiet?: boolean;
```

Do not print the update message

###### Default

```ts
false
```

##### ttl?

```ts
ttl?: number;
```

Time to live in milliseconds.
Determines how long a cached entry is valid.

###### Default

```ts
1000 * 60 * 60 * 24 // (1 day)
```

##### version

```ts
version: string;
```

Package version

***

### UpdateData

```ts
type UpdateData = {
  currentVersion: string;
  latestVersion: string;
  packageManager: string;
  packageName: string;
  type: "latest" | "major" | "minor" | "patch" | "prerelease" | "build";
};
```

#### Properties

##### currentVersion

```ts
currentVersion: string;
```

##### latestVersion

```ts
latestVersion: string;
```

##### packageManager

```ts
packageManager: string;
```

##### packageName

```ts
packageName: string;
```

##### type

```ts
type: "latest" | "major" | "minor" | "patch" | "prerelease" | "build";
```
