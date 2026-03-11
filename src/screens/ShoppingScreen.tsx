import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { useConsumableStore } from '../store/useConsumableStore';
import { colors } from '../theme';
import { formatDateTime } from '../utils/date';

export function ShoppingScreen() {
  const consumables = useConsumableStore((state) => state.consumables);
  const purchases = useConsumableStore((state) => state.purchases);
  const shoppingItems = useConsumableStore((state) => state.shoppingItems);
  const addShoppingItem = useConsumableStore((state) => state.addShoppingItem);
  const removeShoppingItem = useConsumableStore((state) => state.removeShoppingItem);
  const completeShoppingPurchase = useConsumableStore((state) => state.completeShoppingPurchase);

  const autoSuggestedIds = useMemo(() => {
    return consumables
      .filter((item) => !purchases.some((purchase) => purchase.consumableId === item.id && !purchase.finishedAt))
      .map((item) => item.id);
  }, [consumables, purchases]);

  const visibleList = useMemo(() => {
    const persisted = shoppingItems.filter((item) => !item.checked).map((item) => ({ ...item, virtual: false }));
    const virtuals = autoSuggestedIds
      .filter((consumableId) => !persisted.some((item) => item.consumableId === consumableId))
      .map((consumableId) => ({
        id: `virtual_${consumableId}`,
        consumableId,
        source: 'auto' as const,
        checked: false,
        createdAt: new Date().toISOString(),
        virtual: true,
      }));
    return [...persisted, ...virtuals];
  }, [autoSuggestedIds, shoppingItems]);

  const [modalConsumableId, setModalConsumableId] = useState<string | null>(null);
  const [quantityText, setQuantityText] = useState('');

  const selectedConsumable = consumables.find((item) => item.id === modalConsumableId) ?? null;

  return (
    <Screen title="장보기" subtitle="자동 감지 항목을 위로 올리고, 수동 추가는 칩 형태로 분리해서 화면이 덜 산만하도록 정리했어요.">
      <SectionCard title="빠른 추가">
        <View style={styles.quickWrap}>
          {consumables.map((item) => (
            <Pressable key={item.id} onPress={() => addShoppingItem(item.id, 'manual')} style={styles.quickChip}>
              <Text style={styles.quickChipText}>{item.emoji} {item.name}</Text>
            </Pressable>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="현재 장보기 목록" right={<Text style={styles.metaText}>{visibleList.length}개</Text>}>
        {visibleList.length === 0 ? (
          <Text style={styles.emptyText}>지금은 장볼 항목이 없어요.</Text>
        ) : (
          visibleList.map((entry) => {
            const item = consumables.find((consumable) => consumable.id === entry.consumableId);
            if (!item) return null;
            return (
              <View key={entry.id} style={styles.shoppingRow}>
                <View style={styles.rowTop}>
                  <View style={styles.rowTextWrap}>
                    <Text style={styles.shoppingTitle}>{item.emoji} {item.name}</Text>
                    <Text style={styles.shoppingHint}>
                      {entry.source === 'auto' ? '자동 감지' : '수동 추가'} {entry.virtual ? '· 아직 저장 전' : `· ${formatDateTime(entry.createdAt)}`}
                    </Text>
                  </View>
                  <View style={[styles.sourceBadge, entry.source === 'auto' ? styles.sourceAuto : styles.sourceManual]}>
                    <Text style={[styles.sourceBadgeText, entry.source === 'manual' && styles.sourceManualText]}>{entry.source === 'auto' ? 'AUTO' : 'MANUAL'}</Text>
                  </View>
                </View>
                <View style={styles.rowButtons}>
                  {entry.virtual ? (
                    <View style={styles.flex1}><PrimaryButton title="목록 저장" onPress={() => addShoppingItem(entry.consumableId, 'auto')} variant="ghost" compact /></View>
                  ) : (
                    <View style={styles.flex1}><PrimaryButton title="삭제" onPress={() => removeShoppingItem(entry.id)} variant="danger" compact /></View>
                  )}
                  <View style={styles.flex1}>
                    <PrimaryButton
                      title="구매 완료"
                      onPress={() => {
                        if (entry.virtual) addShoppingItem(entry.consumableId, 'auto');
                        setModalConsumableId(entry.consumableId);
                      }}
                      compact
                    />
                  </View>
                </View>
              </View>
            );
          })
        )}
      </SectionCard>

      <Modal transparent visible={!!modalConsumableId} animationType="fade" onRequestClose={() => setModalConsumableId(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>새 구매분 등록</Text>
            <Text style={styles.modalSubtitle}>
              {selectedConsumable ? `${selectedConsumable.emoji} ${selectedConsumable.name}` : '선택한 품목'}을 얼마나 샀는지 입력해 주세요.
            </Text>
            <TextInput
              keyboardType="number-pad"
              placeholder="예: 30"
              value={quantityText}
              onChangeText={setQuantityText}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <View style={styles.flex1}>
                <PrimaryButton title="취소" onPress={() => { setModalConsumableId(null); setQuantityText(''); }} variant="ghost" />
              </View>
              <View style={styles.flex1}>
                <PrimaryButton
                  title="등록"
                  onPress={() => {
                    const qty = Number(quantityText);
                    if (!modalConsumableId || !Number.isFinite(qty) || qty < 1) {
                      Alert.alert('입력 확인', '1 이상 숫자를 입력해 주세요.');
                      return;
                    }
                    const realItem = useConsumableStore
                      .getState()
                      .shoppingItems.find((item) => item.consumableId === modalConsumableId && !item.checked);
                    if (!realItem) {
                      addShoppingItem(modalConsumableId, 'auto');
                    }
                    const syncedItem = useConsumableStore
                      .getState()
                      .shoppingItems.find((item) => item.consumableId === modalConsumableId && !item.checked);
                    if (!syncedItem) {
                      Alert.alert('처리 실패', '장보기 항목을 다시 시도해 주세요.');
                      return;
                    }
                    completeShoppingPurchase(syncedItem.id, qty);
                    setModalConsumableId(null);
                    setQuantityText('');
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  metaText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted,
  },
  shoppingRow: {
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowTextWrap: {
    gap: 4,
    flex: 1,
  },
  shoppingTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.text,
  },
  shoppingHint: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
  },
  sourceBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sourceAuto: {
    backgroundColor: colors.warningSoft,
  },
  sourceManual: {
    backgroundColor: colors.primarySoft,
  },
  sourceBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: colors.warning,
  },
  sourceManualText: {
    color: colors.primarySoftText,
  },
  rowButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.text,
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 19,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: colors.surfaceAlt,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
});
