import { atom } from 'jotai/vanilla';
import { proxy, subscribe } from 'valtio/vanilla';
import { deepClone } from 'valtio/vanilla/utils';

type Wrapped<T> = { value: T };

type ProxyFn<T> = (obj: Wrapped<T>) => Wrapped<T>;

type Options<T> = {
  proxyFn?: ProxyFn<T>;
};

export function mutableAtom<Value>(
  initialValue: Value,
  options?: Options<Value>,
) {
  const proxyFn: ProxyFn<Value> = options?.proxyFn ?? proxy;

  const refreshAtom = atom(0);

  // Set by INTERNAL_onInit, which runs right before the first read in a store.
  let nextTriggerRefresh: (() => void) | undefined;

  const stateAtom = atom(
    () => {
      const triggerRefresh = nextTriggerRefresh!;
      nextTriggerRefresh = undefined;
      const state: State<Value> = {
        proxyState: proxyFn({ value: deepClone(initialValue) as Value }),
        triggerRefresh,
      };
      subscribeWeakly(state);
      return state;
    },
    (_get, set) => set(refreshAtom, (c) => c + 1),
  );
  // `this` can be a copy of stateAtom, such as in a scope of jotai-scope.
  stateAtom.INTERNAL_onInit = function (this: typeof stateAtom, store) {
    nextTriggerRefresh = () => store.set(this);
  };

  if (process.env.NODE_ENV !== 'production') {
    refreshAtom.debugPrivate = true;
    stateAtom.debugPrivate = true;
  }

  /**
   * wrap the proxy state in a proxy to ensure rerender on value change
   */
  function wrapProxyState(state: State<Value>) {
    return new Proxy(state.proxyState, {
      // They use `state`, so that it stays subscribed while the proxy is held.
      get(_target, property) {
        return state.proxyState[property as keyof ProxyState<Value>];
      },
      set(_target, property, value) {
        if (property === 'value') {
          state.proxyState[property] = value;
          return true;
        }
        return false;
      },
    });
  }

  /**
   * create an atom that returns the proxy state
   */
  const proxyEffectAtom = atom<ProxyState<Value>>((get) => {
    get(refreshAtom); // subscribe to value updates
    return wrapProxyState(get(stateAtom));
  });
  return proxyEffectAtom;
}

// Older versions of Hermes have WeakRef but no FinalizationRegistry.
const registry =
  typeof FinalizationRegistry === 'undefined'
    ? undefined
    : new FinalizationRegistry<() => void>((unsubscribe) => unsubscribe());

// Valtio keeps a subscribed proxy and its callback in memory, so the callback
// holds the state weakly, and collecting the state ends the subscription.
const subscribeWeakly = <Value>(state: State<Value>) => {
  const stateRef = new WeakRef(state);
  const unsubscribe = subscribe(state.proxyState, () =>
    stateRef.deref()?.triggerRefresh(),
  );
  registry?.register(state, unsubscribe);
};

type State<Value> = {
  proxyState: ProxyState<Value>;
  triggerRefresh: () => void;
};

export type ProxyState<Value> = { value: Value };
