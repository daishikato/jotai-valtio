import { atom } from 'jotai/vanilla';
import type { SetStateAction } from 'jotai/vanilla';
import { snapshot, subscribe } from 'valtio/vanilla';
import { applyChanges } from 'valtio/vanilla/utils';

export function atomWithProxy<Value extends object>(proxyObject: Value) {
  const baseAtom = atom(snapshot(proxyObject));
  if (process.env.NODE_ENV !== 'production') {
    baseAtom.debugPrivate = true;
  }

  baseAtom.onMount = (setValue) => {
    const callback = () => {
      setValue(snapshot(proxyObject));
    };
    const unsub = subscribe(proxyObject, callback);
    callback();
    return unsub;
  };
  const derivedAtom = atom(
    (get) => get(baseAtom) as Value,
    (_get, set, update: SetStateAction<Value>) => {
      // baseAtom is behind the proxy in a batch, and while it isn't mounted.
      const newValue =
        typeof update === 'function'
          ? (update as (prev: Value) => Value)(snapshot(proxyObject) as Value)
          : update;
      applyChanges(proxyObject, newValue);
      set(baseAtom, snapshot(proxyObject));
    },
  );
  return derivedAtom;
}
