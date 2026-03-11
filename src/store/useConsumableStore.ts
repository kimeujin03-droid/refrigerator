import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppState, Consumable, Purchase, ShoppingItem } from '../types';
import { todayISO } from '../utils/date';
import { createId } from '../utils/ids';
import { zustandStorage } from './mmkv';

const activePurchaseFor = (purchases: Purchase[], consumableId: string) =>
  purchases
    .filter((purchase) => purchase.consumableId === consumableId && !purchase.finishedAt)
    .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt))[0];

const ensureShoppingItem = (shoppingItems: ShoppingItem[], consumableId: string, source: 'manual' | 'auto' = 'auto') => {
  const existing = shoppingItems.find((item) => item.consumableId === consumableId && !item.checked);
  if (existing) return shoppingItems;
  return [
    {
      id: createId('shopping'),
      consumableId,
      source,
      checked: false,
      createdAt: new Date().toISOString(),
    },
    ...shoppingItems,
  ];
};

const initialConsumables: Consumable[] = [
  { id: createId('item'), name: '계란', emoji: '🥚', section: 'fridge', createdAt: new Date().toISOString() },
  { id: createId('item'), name: '우유', emoji: '🥛', section: 'fridge', createdAt: new Date().toISOString() },
  { id: createId('item'), name: '키친타월', emoji: '🧻', section: 'shelf', createdAt: new Date().toISOString() },
];

export const useConsumableStore = create<AppState>()(
  persist(
    (set, get) => ({
      consumables: initialConsumables,
      purchases: [],
      logs: [],
      shoppingItems: [],

      addConsumable: (payload) =>
        set((state) => ({
          consumables: [
            {
              id: createId('item'),
              createdAt: new Date().toISOString(),
              ...payload,
            },
            ...state.consumables,
          ],
        })),

      updateConsumable: (id, payload) =>
        set((state) => ({
          consumables: state.consumables.map((item) => (item.id === id ? { ...item, ...payload } : item)),
        })),

      deleteConsumable: (id) =>
        set((state) => ({
          consumables: state.consumables.filter((item) => item.id !== id),
          purchases: state.purchases.filter((purchase) => purchase.consumableId !== id),
          logs: state.logs.filter((log) => log.consumableId !== id),
          shoppingItems: state.shoppingItems.filter((item) => item.consumableId !== id),
        })),

      addPurchase: ({ consumableId, quantity, purchasedAt }) =>
        set((state) => {
          const cleanedShopping = state.shoppingItems.filter((item) => item.consumableId !== consumableId || item.checked);
          return {
            purchases: [
              {
                id: createId('purchase'),
                consumableId,
                quantity,
                purchasedAt: purchasedAt ?? todayISO(),
                usageCount: 0,
              },
              ...state.purchases,
            ],
            shoppingItems: cleanedShopping,
          };
        }),

      recordUse: (consumableId) =>
        set((state) => {
          const active = activePurchaseFor(state.purchases, consumableId);
          if (!active) {
            return {
              shoppingItems: ensureShoppingItem(state.shoppingItems, consumableId, 'auto'),
            };
          }
          return {
            purchases: state.purchases.map((purchase) =>
              purchase.id === active.id
                ? { ...purchase, usageCount: purchase.usageCount + 1 }
                : purchase,
            ),
            logs: [
              {
                id: createId('log'),
                purchaseId: active.id,
                consumableId,
                usedAt: new Date().toISOString(),
                delta: 1,
                type: 'used',
              },
              ...state.logs,
            ],
          };
        }),

      undoLatestUse: (consumableId) =>
        set((state) => {
          const targetLog = state.logs.find((log) => log.consumableId === consumableId && log.type === 'used');
          if (!targetLog) return state;
          return {
            logs: state.logs.filter((log) => log.id !== targetLog.id),
            purchases: state.purchases.map((purchase) =>
              purchase.id === targetLog.purchaseId
                ? { ...purchase, usageCount: Math.max(0, purchase.usageCount - targetLog.delta) }
                : purchase,
            ),
          };
        }),

      finishActivePurchase: (consumableId) =>
        set((state) => {
          const active = activePurchaseFor(state.purchases, consumableId);
          if (!active) {
            return {
              shoppingItems: ensureShoppingItem(state.shoppingItems, consumableId, 'auto'),
            };
          }
          return {
            purchases: state.purchases.map((purchase) =>
              purchase.id === active.id
                ? { ...purchase, finishedAt: new Date().toISOString() }
                : purchase,
            ),
            logs: [
              {
                id: createId('log'),
                purchaseId: active.id,
                consumableId,
                usedAt: new Date().toISOString(),
                delta: 0,
                type: 'finished',
              },
              ...state.logs,
            ],
            shoppingItems: ensureShoppingItem(state.shoppingItems, consumableId, 'auto'),
          };
        }),

      reopenLatestFinishedPurchase: (consumableId) =>
        set((state) => {
          const latestFinished = state.purchases
            .filter((purchase) => purchase.consumableId === consumableId && purchase.finishedAt)
            .sort((a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? ''))[0];
          if (!latestFinished) return state;
          const finishLog = state.logs.find((log) => log.purchaseId === latestFinished.id && log.type === 'finished');
          return {
            purchases: state.purchases.map((purchase) =>
              purchase.id === latestFinished.id
                ? { ...purchase, finishedAt: undefined }
                : purchase,
            ),
            logs: finishLog ? state.logs.filter((log) => log.id !== finishLog.id) : state.logs,
            shoppingItems: state.shoppingItems.filter((item) => item.consumableId !== consumableId),
          };
        }),

      addShoppingItem: (consumableId, source = 'manual') =>
        set((state) => ({
          shoppingItems: ensureShoppingItem(state.shoppingItems, consumableId, source),
        })),

      toggleShoppingItem: (shoppingItemId) =>
        set((state) => ({
          shoppingItems: state.shoppingItems.map((item) =>
            item.id === shoppingItemId ? { ...item, checked: !item.checked } : item,
          ),
        })),

      removeShoppingItem: (shoppingItemId) =>
        set((state) => ({
          shoppingItems: state.shoppingItems.filter((item) => item.id !== shoppingItemId),
        })),

      completeShoppingPurchase: (shoppingItemId, quantity) => {
        const item = get().shoppingItems.find((entry) => entry.id === shoppingItemId);
        if (!item) return;
        get().addPurchase({ consumableId: item.consumableId, quantity, purchasedAt: todayISO() });
      },
    }),
    {
      name: 'consumable-tracker-store',
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
    },
  ),
);
