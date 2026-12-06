import { AsyncLocalStorage } from "node:async_hooks";

type Scope = { active: boolean };
type WriteQueue = { tail: Promise<void>; context: AsyncLocalStorage<Scope> };
const key = Symbol.for("vitalbacter.write-lock");
const shared = globalThis as typeof globalThis & { [key]?: WriteQueue };
const queue = shared[key] ??= { tail: Promise.resolve(), context: new AsyncLocalStorage<Scope>() };

/** Un único escritor por proceso, compartido también entre las distintas rutas. */
export async function withWriteLock<T>(work: () => Promise<T>): Promise<T> {
  if (queue.context.getStore()?.active) return work();
  const previous = queue.tail;
  let release!: () => void;
  queue.tail = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  const scope = { active: true };
  try {
    return await queue.context.run(scope, work);
  } finally {
    scope.active = false;
    release();
  }
}

const adapterWrites = new Set(["create", "update", "updateMany", "delete", "deleteMany", "consumeOne", "incrementOne", "transaction"]);

/** Las escrituras de sesión comparten el bloqueo de pedidos y catálogo. */
export function withLockedAdapter<T extends object>(adapter: T): T {
  return new Proxy(adapter, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (typeof value !== "function" || !adapterWrites.has(String(property))) return value;
      return (...args: unknown[]) => withWriteLock(() => Reflect.apply(value, target, args));
    },
  });
}
