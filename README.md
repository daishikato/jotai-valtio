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

`atomWithProxy` no longer has the `sync` option. Valtio v3 notifies synchronously, so the atom is updated after each change to the proxy:

```diff
- const stateAtom = atomWithProxy(proxyState, { sync: true });
+ const stateAtom = atomWithProxy(proxyState);
```

To update the atom once for several changes to the proxy, wrap them in `batch`:

```js
import { batch } from 'valtio/vanilla';

batch(() => {
  ++proxyState.count;
  proxyState.text = 'hello';
});
```

This is for changes to the proxy. Setting the atom updates it at once, also in a `batch`.

If you change a proxy in a `batch` or in a callback that a change of a proxy triggers, the atoms are updated only after the `batch` or the running callbacks. Until then, derived atoms can have their old values. This applies to `mutableAtom` too.

See the [release notes](https://github.com/jotaijs/jotai-valtio/releases/tag/v0.7.0) for the other changes, and [Valtio's migration guide](https://github.com/pmndrs/valtio/blob/main/docs/guides/migrating-to-v3.mdx) for those of Valtio.
