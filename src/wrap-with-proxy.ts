/**
 * Wrap objects in a revocable proxy. Revocation offers guarantees about
 * use-after-free and avoids memory leaks. Perhaps more importantly, it
 * provides a unique identity for each API exposed by a resource, which allows
 * us to map an API back to the resource that created it. The consequence of
 * object identity is important.
 *
 * Consider: If a resource provisions and re-exports another resource, when
 * you go to deallocate the parent, the API maps back to the child and
 * completely misses the parent.
 *
 * We magically skirt that issue by wrapping everything in a proxy and thus
 * assigning a new identity every time. Of course, all magic comes at a price.
 * The penalty here is `this` binding. Private fields and exotic objects
 * (`Map`, `Set`, some Node tools) strictly depend on the `this` context being
 * itself, not a proxy. Methods can throw very confusing errors because they
 * can't get at private state.
 *
 * The bind-context utility is exposed as a workaround. Alternatively, you can
 * export a wrapping object instead: `{ value: T }`.
 *
 * The proxy also synthesizes a `Symbol.asyncDispose` method so resources can
 * be managed with `await using`. It tears the resource down through the given
 * `destroy` function (injected to avoid a circular import). We intercept the
 * property here rather than writing it onto the resource value to avoid
 * mutating user objects.
 */
export default function wrapWithProxy<T extends object>(
  value: T,
  destroy: (handle: object) => Promise<void>,
): { proxy: T & AsyncDisposable; revoke: () => void } {
  const { proxy, revoke } = Proxy.revocable(value, {
    get(target, property, receiver) {
      if (property === Symbol.asyncDispose) {
        return () => destroy(receiver);
      }

      return Reflect.get(target, property, receiver);
    },
  });

  // The `get` trap adds `Symbol.asyncDispose`, which the proxy type can't see.
  return { proxy: proxy as T & AsyncDisposable, revoke };
}
