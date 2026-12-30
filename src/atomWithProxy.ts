import { atom } from 'jotai/vanilla';
import type { SetStateAction, WritableAtom } from 'jotai/vanilla';
import { snapshot, subscribe } from 'valtio/vanilla';
import { applyChanges } from 'valtio/vanilla/utils';

/**
 * Creates an atom that is synced with a Valtio proxy in both directions.
 *
 * Its value is a snapshot of the proxy, updated after each change while the
 * atom is mounted. A change in a `batch`, or in a callback that a change of a
 * proxy triggers, updates it only after the `batch` or the running callbacks.
 *
 * Setting the atom writes only what differs into the proxy, as Valtio's
 * `applyChanges` does, and updates it at once.
 *
 * @example
 * const state = proxy({ count: 0 });
 * const stateAtom = atomWithProxy(state);
 * store.set(stateAtom, (prev) => ({ ...prev, count: prev.count + 1 }));
 */
export function atomWithProxy<Value extends object>(
  proxyObject: Value,
): WritableAtom<Value, [SetStateAction<Value>], void> {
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
