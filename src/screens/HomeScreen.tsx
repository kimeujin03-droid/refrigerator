import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { useConsumableStore } from '../store/useConsumableStore';
import { colors } from '../theme';
import type { ConsumableSection } from '../types';

function ConsumableTile({ itemId }: { itemId: string }) {
  const consumables = useConsumableStore((state) => state.consumables);
  const purchases = useConsumableStore((state) => state.purchases);
  const recordUse = useConsumableStore((state) => state.recordUse);
  const undoLatestUse = useConsumableStore((state) => state.undoLatestUse);
  const finishActivePurchase = useConsumableStore((state) => state.finishActivePurchase);

  const item = consumables.find((entry) => entry.id === itemId);
  if (!item) return null;

  const activePurchase = purchases
    .filter((purchase) => purchase.consumableId === item.id && !purchase.finishedAt)
    .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt))[0];

  const completedCount = purchases.filter((purchase) => purchase.consumableId === item.id && purchase.finishedAt).length;
  const totalCompletedUsage = purchases
    .filter((purchase) => purchase.consumableId === item.id && purchase.finishedAt)
    .reduce((sum, purchase) => sum + purchase.usageCount, 0);
  const average = completedCount ? Math.round(totalCompletedUsage / completedCount) : null;

  const hasActive = !!activePurchase;
  const usageCount = activePurchase?.usageCount ?? 0;
  const quantity = activePurchase?.quantity ?? 0;

  return (
    <View style={[styles.tile, item.section === 'fridge' ? styles.fridgeTile : styles.shelfTile]}>
      <Pressable
        onPress={() => {
          if (!hasActive) {
            Alert.alert('구매 기록 필요', `${item.name}의 현재 구매분이 없어요. 장보기 탭이나 설정 탭에서 새 구매를 등록해 주세요.`);
            recordUse(item.id);
            return;
          }
          recordUse(item.id);
        }}
        style={({ pressed }) => [styles.tilePressable, pressed && styles.pressed]}
      >
        <View style={styles.tileTopRow}>
          <View style={styles.itemIdentity}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <View style={styles.identityTextWrap}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.helperText}>{hasActive ? '탭하면 즉시 1회 사용 기록' : '활성 구매가 없어서 장보기 후보로 올라갑니다'}</Text>
            </View>
          </View>
          <View style={[styles.statusPill, hasActive ? styles.statusActive : styles.statusInactive]}>
            <Text style={[styles.statusPillText, !hasActive && styles.statusInactiveText]}>{hasActive ? '사용 중' : '비어 있음'}</Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>이번 구매</Text>
            <Text style={styles.metricValue}>{quantity}개</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>누적 사용</Text>
            <Text style={[styles.metricValue, styles.metricPrimary]}>{usageCount}회</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>역대 평균</Text>
            <Text style={styles.metricValue}>{average ?? '-'}{average !== null ? '회' : ''}</Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.tileActions}>
        <PrimaryButton title="+1 사용" onPress={() => recordUse(item.id)} disabled={!hasActive} />
        <View style={styles.actionRow}>
          <View style={styles.flex1}>
            <PrimaryButton title="되돌리기" onPress={() => undoLatestUse(item.id)} variant="ghost" compact />
          </View>
          <View style={styles.flex1}>
            <PrimaryButton title="소진" onPress={() => finishActivePurchase(item.id)} variant="danger" disabled={!hasActive} compact />
          </View>
        </View>
      </View>
    </View>
  );
}

export function HomeScreen() {
  const consumables = useConsumableStore((state) => state.consumables);
  const purchases = useConsumableStore((state) => state.purchases);
  const activeCount = purchases.filter((purchase) => !purchase.finishedAt).length;

  const renderSection = (section: ConsumableSection, title: string) => {
    const items = consumables.filter((item) => item.section === section);
    return (
      <SectionCard title={title} right={<Text style={styles.countText}>{items.length}개</Text>}>
        {items.length === 0 ? (
          <Text style={styles.emptyText}>아직 등록된 품목이 없어요.</Text>
        ) : (
          items.map((item) => <ConsumableTile key={item.id} itemId={item.id} />)
        )}
      </SectionCard>
    );
  };

  return (
    <Screen title="소모품 홈" subtitle="냉장고와 선반을 나눠 두고, 가장 많이 쓰는 행동은 크게, 보조 행동은 가볍게 배치했어요.">
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>등록 품목</Text>
          <Text style={styles.summaryValue}>{consumables.length}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>사용 중 구매분</Text>
          <Text style={styles.summaryValue}>{activeCount}</Text>
        </View>
      </View>
      {renderSection('fridge', '🧊 냉장고')}
      {renderSection('shelf', '📦 선반')}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '700',
  },
  summaryValue: {
    fontSize: 24,
    color: colors.text,
    fontWeight: '900',
  },
  countText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted,
  },
  tile: {
    gap: 12,
    padding: 14,
    borderRadius: 22,
    borderWidth: 1,
  },
  fridgeTile: {
    backgroundColor: colors.fridge,
    borderColor: '#DCEAFD',
  },
  shelfTile: {
    backgroundColor: colors.shelf,
    borderColor: '#E7DDFB',
  },
  tilePressable: {
    gap: 12,
  },
  pressed: {
    opacity: 0.9,
  },
  tileTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'flex-start',
  },
  itemIdentity: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  identityTextWrap: {
    gap: 4,
    flex: 1,
  },
  emoji: {
    fontSize: 30,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.text,
  },
  helperText: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusActive: {
    backgroundColor: colors.successSoft,
  },
  statusInactive: {
    backgroundColor: '#F1F3F7',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.success,
  },
  statusInactiveText: {
    color: colors.muted,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  metricCard: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.72)',
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '700',
  },
  metricValue: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '900',
  },
  metricPrimary: {
    color: colors.primary,
  },
  tileActions: {
    gap: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
});
