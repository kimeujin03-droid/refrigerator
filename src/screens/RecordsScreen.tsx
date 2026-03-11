import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { useConsumableStore } from '../store/useConsumableStore';
import { colors } from '../theme';
import { formatDate, formatDateTime } from '../utils/date';

export function RecordsScreen() {
  const consumables = useConsumableStore((state) => state.consumables);
  const purchases = useConsumableStore((state) => state.purchases);
  const logs = useConsumableStore((state) => state.logs);

  return (
    <Screen title="사용 기록" subtitle="최근 로그는 아래에 좁게, 핵심 숫자는 위에 넓게 보여서 한눈에 비교되도록 정리했어요.">
      {consumables.map((item) => {
        const itemPurchases = purchases
          .filter((purchase) => purchase.consumableId === item.id)
          .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));

        const latest = itemPurchases[0];
        const completed = itemPurchases.filter((purchase) => purchase.finishedAt);
        const averageUsage = completed.length
          ? Math.round(completed.reduce((sum, purchase) => sum + purchase.usageCount, 0) / completed.length)
          : null;
        const itemLogs = logs
          .filter((log) => log.consumableId === item.id)
          .sort((a, b) => (b.usedAt > a.usedAt ? 1 : -1))
          .slice(0, 6);

        return (
          <SectionCard
            key={item.id}
            title={`${item.emoji} ${item.name}`}
            right={<Text style={styles.sectionMeta}>{item.section === 'fridge' ? '냉장고' : '선반'}</Text>}
          >
            {latest ? (
              <View style={styles.statsWrap}>
                <View style={[styles.statBox, styles.statPrimary]}>
                  <Text style={styles.statLabel}>이번 구매 사용</Text>
                  <Text style={styles.statValue}>{latest.usageCount}회</Text>
                  <Text style={styles.statHint}>{formatDate(latest.purchasedAt)} 시작</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>구매 수량</Text>
                  <Text style={styles.statValue}>{latest.quantity}개</Text>
                  <Text style={styles.statHint}>{latest.finishedAt ? '소진 완료' : '진행 중'}</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>역대 평균</Text>
                  <Text style={styles.statValue}>{averageUsage ?? '-' }{averageUsage !== null ? '회' : ''}</Text>
                  <Text style={styles.statHint}>완료 {completed.length}건 기준</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.emptyText}>아직 구매 기록이 없어요.</Text>
            )}

            {itemPurchases.length > 0 && (
              <View style={styles.block}>
                <Text style={styles.subheading}>구매 이력</Text>
                {itemPurchases.slice(0, 4).map((purchase) => (
                  <View key={purchase.id} style={styles.historyRow}>
                    <Text style={styles.historyDate}>{formatDate(purchase.purchasedAt)}</Text>
                    <Text style={styles.historyText}>
                      {purchase.quantity}개 · {purchase.usageCount}회 사용 · {purchase.finishedAt ? '완료' : '진행 중'}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {itemLogs.length > 0 && (
              <View style={styles.block}>
                <Text style={styles.subheading}>최근 로그</Text>
                {itemLogs.map((log) => (
                  <View key={log.id} style={styles.logRow}>
                    <Text style={styles.logTime}>{formatDateTime(log.usedAt)}</Text>
                    <Text style={[styles.logBadge, log.type === 'finished' ? styles.logFinish : styles.logUse]}>
                      {log.type === 'finished' ? '소진 처리' : '+1 사용'}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </SectionCard>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionMeta: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted,
  },
  statsWrap: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    backgroundColor: colors.surfaceAlt,
    gap: 4,
  },
  statPrimary: {
    backgroundColor: colors.primarySoft,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.text,
  },
  statHint: {
    fontSize: 11,
    color: colors.muted,
  },
  block: {
    gap: 8,
    paddingTop: 4,
  },
  subheading: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  historyRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  historyDate: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primarySoftText,
    width: 72,
  },
  historyText: {
    fontSize: 12,
    color: colors.text,
    flex: 1,
  },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 8,
  },
  logTime: {
    fontSize: 12,
    color: colors.muted,
  },
  logBadge: {
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '800',
  },
  logUse: {
    color: colors.primarySoftText,
    backgroundColor: colors.primarySoft,
  },
  logFinish: {
    color: colors.success,
    backgroundColor: colors.successSoft,
  },
});
