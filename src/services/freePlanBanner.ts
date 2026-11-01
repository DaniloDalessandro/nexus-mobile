/**
 * Controle do aviso "Você está no plano gratuito" (FreePlanBanner).
 *
 * Mesma regra do web: aparece uma vez por login. Depois que o usuário fecha,
 * não volta ao trocar de aba ou reabrir o app — só no próximo login
 * (e-mail/senha, cadastro ou Google).
 *
 * Guardamos no SecureStore o id do usuário que dispensou o aviso; o login
 * (setAuth) e o logout (clearAuth) limpam a marcação.
 */
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = 'nexusia_free_plan_banner_dismissed';

// Todas as operações passam por uma fila única, na ordem em que foram chamadas.
// Ex.: fechar o aviso e sair logo em seguida nunca deixa a marcação gravada
// depois da limpeza do logout.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(op: () => Promise<T>): Promise<T> {
  const result = queue.then(op, op);
  queue = result.catch(() => undefined);
  return result;
}

export function isFreePlanBannerDismissed(userId: string): Promise<boolean> {
  return enqueue(async () => (await SecureStore.getItemAsync(STORAGE_KEY)) === userId).catch(
    () => false,
  );
}

export function dismissFreePlanBanner(userId: string): Promise<void> {
  return enqueue(() => SecureStore.setItemAsync(STORAGE_KEY, userId)).catch(() => {
    // armazenamento indisponível: o aviso só some até o app ser reaberto
  });
}

export function resetFreePlanBannerDismissal(): Promise<void> {
  return enqueue(() => SecureStore.deleteItemAsync(STORAGE_KEY)).catch(() => {});
}
