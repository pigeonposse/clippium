# `@clippium/i18n` - API documentation

## Functions

### i18n()

```ts
function i18n<Opts extends I18nOpts>(opts: Opts): Promise<{
  changeLang: (lang: Lang) => Promise<boolean>;
  getCurrentLang: () => Lang;
  getCurrentLocales: () => Promise<{
   [namespace: string]: {
   [key: string]: string | object;
   };
  }>;
  getLangs: () => Lang[];
  getLocales: (lang?: Lang) => Promise<{
   [namespace: string]: {
   [key: string]: string | object;
   };
  }>;
  t: (value: TParam, tOpts?: Record<string, unknown>) => string;
}>;
```

Initializes the i18n library with the provided options and returns an i18n object with helper methods.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-opts"></a> `Opts` *extends* [`I18nOpts`](#i18nopts) |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | `Opts` | Options for configuring i18n. |

#### Returns

`Promise`\<\{
  `changeLang`: (`lang`: `Lang`) => `Promise`\<`boolean`\>;
  `getCurrentLang`: () => `Lang`;
  `getCurrentLocales`: () => `Promise`\<\{
   \[`namespace`: `string`\]: \{
   \[`key`: `string`\]: `string` \| `object`;
   \};
  \}\>;
  `getLangs`: () => `Lang`[];
  `getLocales`: (`lang?`: `Lang`) => `Promise`\<\{
   \[`namespace`: `string`\]: \{
   \[`key`: `string`\]: `string` \| `object`;
   \};
  \}\>;
  `t`: (`value`: `TParam`, `tOpts?`: `Record`\<`string`, `unknown`\>) => `string`;
\}\>

- An object with helper methods for managing localization.

#### Example

```ts
import { i18n } from '@clippium/i18n'

const I18N = await i18n({
  locales: {
    en: { general: { greet: '🇬🇧 Hello pigeon' } },
    es: { general: { greet: '🇪🇸 Hola paloma' } }
  },
});

const currentLang = I18N.getCurrentLang();
const availableLangs = I18N.getLangs();
const translatedString = I18N._('general:greet');

console.log(
  currentLang,
  availableLangs,  // returns ['es', 'en']
  translatedString
)

// change lang to spanish
I18N.changeLang('es')

console.log(I18N.getCurrentLang()) // returns 'es'
```

## Type Aliases

### I18nOpts

```ts
type I18nOpts = {
  defaultLocale?: string;
  locales: {
   [language: string]: {
   [namespace: string]: {
   [key: string]: string | object;
   };
   };
  };
};
```

Options for configuring i18n.

#### Properties

##### defaultLocale?

```ts
defaultLocale?: string;
```

Default language.
If not set, gets the system language and takes the locales object's first language as the fallback language.

##### locales

```ts
locales: {
[language: string]: {
[namespace: string]: {
[key: string]: string | object;
};
};
};
```

Set your translations.

###### Index Signature

```ts
[language: string]: {
[namespace: string]: {
[key: string]: string | object;
};
}
```

Specify the language code as the key and provide an object with namespace translations as the value.

###### Example

```ts
const locales = {
  en: { general: { greet: '🇬🇧 Hello pigeon' } },
  es: { general: { greet: '🇪🇸 Hola paloma' } }
}
```
