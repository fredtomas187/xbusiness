/**
 * SyncService — sincroniza dados offline quando a ligação é restaurada.
 * Usa expo-network (incluído no Expo SDK 52) em vez de @react-native-community/netinfo.
 */
import * as Network from 'expo-network';
import { getPendingVendas, markVendaSynced } from './db.local';
import { vendasService } from './vendas.service';
import { useAppStore } from '../store/app.store';

let _interval: ReturnType<typeof setInterval> | null = null;

export function startSync() {
  // Verifica conectividade a cada 15 segundos
  _interval = setInterval(async () => {
    try {
      const state = await Network.getNetworkStateAsync();
      const isOnline = state.isConnected === true && state.isInternetReachable === true;
      useAppStore.getState().setOffline(!isOnline);
      if (isOnline) {
        await syncVendas();
      }
    } catch {
      // Falha silenciosa — a app continua a funcionar offline
    }
  }, 15000);

  // Verificação imediata ao iniciar
  Network.getNetworkStateAsync().then((state) => {
    const isOnline = state.isConnected === true && state.isInternetReachable === true;
    useAppStore.getState().setOffline(!isOnline);
  }).catch(() => {});
}

export function stopSync() {
  if (_interval) {
    clearInterval(_interval);
    _interval = null;
  }
}

async function syncVendas() {
  try {
    const pending = await getPendingVendas();
    if (!pending.length) return;

    console.log(`[Sync] A sincronizar ${pending.length} venda(s) offline…`);

    for (const row of pending) {
      try {
        const venda = JSON.parse(row.payload);
        await vendasService.criarVenda(venda);
        await markVendaSynced(row.id);
      } catch {
        // Manter na fila para tentar novamente
      }
    }

    useAppStore.getState().resetPending();
    console.log('[Sync] Sincronização concluída.');
  } catch {
    // Silencioso
  }
}
