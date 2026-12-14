/** Tareas de fondo del servidor: cierra los pedidos que no se pagaron en 10 minutos. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  const shared = globalThis as typeof globalThis & { __vitalbacterOrderExpiry?: ReturnType<typeof setInterval> };
  if (shared.__vitalbacterOrderExpiry) return;
  const { expireUnpaidOrders } = await import("@/lib/db/order-expiry");
  const run = async () => {
    try {
      const closed = await expireUnpaidOrders();
      if (closed) console.log(`pedidos: ${closed} cerrados por falta de pago`);
    } catch {
      console.error("pedidos: no se pudieron cerrar los pendientes vencidos");
    }
  };
  await run();
  const timer = setInterval(run, 60_000);
  if (typeof timer.unref === "function") timer.unref();
  shared.__vitalbacterOrderExpiry = timer;
}
