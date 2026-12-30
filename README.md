# jotai-valtio

👻💊

Jotai integration library for Valtio

https://jotai.org/docs/integrations/valtio

## Installation

The version to install depends on your version of Valtio:

| Valtio | jotai-valtio | Jotai        | Install                                         |
| ------ | ------------ | ------------ | ----------------------------------------------- |
| v3     | 0.7          | v3 or v2.16+ | `npm install jotai valtio jotai-valtio`         |
| v2     | 0.6          | v2           | `npm install jotai@2 valtio@2 jotai-valtio@0.6` |

This README is for 0.7, which is ESM only as Valtio v3 is.

## Migrating from 0.6 to 0.7

`atomWithProxy` no longer has the `sync` option. As Valtio v3 does, it updates the atom synchronously after each change, so remove the option:

```diff
- const stateAtom = atomWithProxy(proxyState, { sync: true });
+ const stateAtom = atomWithProxy(proxyState);
```

To update the atom once for several changes, wrap them in `batch`:

```js
import { batch } from 'valtio/vanilla';

batch(() => {
  ++proxyState.count;
  proxyState.text = 'hello';
});
```

See the [release notes](https://github.com/jotaijs/jotai-valtio/releases/tag/v0.7.0) for the other changes, and [Valtio's migration guide](https://github.com/pmndrs/valtio/blob/main/docs/guides/migrating-to-v3.mdx) for those of Valtio.
