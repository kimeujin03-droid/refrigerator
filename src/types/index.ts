export type ConsumableSection = 'fridge' | 'shelf';

export interface Consumable {
  id: string;
  name: string;
  emoji: string;
  section: ConsumableSection;
  createdAt: string;
}

export interface Purchase {
  id: string;
  consumableId: string;
  quantity: number;
  purchasedAt: string;
  finishedAt?: string;
  usageCount: number;
}

export interface UseLog {
  id: string;
  purchaseId: string;
  consumableId: string;
  usedAt: string;
  delta: number;
  type: 'used' | 'finished' | 'undo';
}

export interface ShoppingItem {
  id: string;
  consumableId: string;
  source: 'manual' | 'auto';
  checked: boolean;
  createdAt: string;
}

export interface AppState {
  consumables: Consumable[];
  purchases: Purchase[];
  logs: UseLog[];
  shoppingItems: ShoppingItem[];
  addConsumable: (payload: Omit<Consumable, 'id' | 'createdAt'>) => void;
  updateConsumable: (id: string, payload: Partial<Omit<Consumable, 'id' | 'createdAt'>>) => void;
  deleteConsumable: (id: string) => void;
  addPurchase: (payload: { consumableId: string; quantity: number; purchasedAt?: string }) => void;
  recordUse: (consumableId: string) => void;
  undoLatestUse: (consumableId: string) => void;
  finishActivePurchase: (consumableId: string) => void;
  reopenLatestFinishedPurchase: (consumableId: string) => void;
  addShoppingItem: (consumableId: string, source?: 'manual' | 'auto') => void;
  toggleShoppingItem: (shoppingItemId: string) => void;
  removeShoppingItem: (shoppingItemId: string) => void;
  completeShoppingPurchase: (shoppingItemId: string, quantity: number) => void;
}
