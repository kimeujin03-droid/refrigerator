import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { useConsumableStore } from '../store/useConsumableStore';
import { colors } from '../theme';
import type { ConsumableSection } from '../types';

const defaultForm = {
  name: '',
  emoji: '',
  section: 'fridge' as ConsumableSection,
};

export function SettingsScreen() {
  const consumables = useConsumableStore((state) => state.consumables);
  const addConsumable = useConsumableStore((state) => state.addConsumable);
  const updateConsumable = useConsumableStore((state) => state.updateConsumable);
  const deleteConsumable = useConsumableStore((state) => state.deleteConsumable);
  const addPurchase = useConsumableStore((state) => state.addPurchase);

  const [form, setForm] = useState(defaultForm);

  return (
    <Screen title="설정" subtitle="폼과 리스트를 같은 톤으로 맞추고, 섹션 전환은 세그먼트 느낌으로 눌리게 정리했어요.">
      <SectionCard title="새 소모품 추가">
        <View style={styles.formRow}>
          <View style={styles.emojiInputWrap}>
            <Text style={styles.inputLabel}>이모지</Text>
            <TextInput
              value={form.emoji}
              onChangeText={(value) => setForm((prev) => ({ ...prev, emoji: value }))}
              placeholder="🥚"
              style={styles.input}
              maxLength={4}
            />
          </View>
          <View style={styles.nameInputWrap}>
            <Text style={styles.inputLabel}>이름</Text>
            <TextInput
              value={form.name}
              onChangeText={(value) => setForm((prev) => ({ ...prev, name: value }))}
              placeholder="예: 계란"
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.segmentRow}>
          {(['fridge', 'shelf'] as ConsumableSection[]).map((section) => (
            <View key={section} style={styles.segmentButtonWrap}>
              <PrimaryButton
                title={section === 'fridge' ? '🧊 냉장고' : '📦 선반'}
                onPress={() => setForm((prev) => ({ ...prev, section }))}
                variant={form.section === section ? 'primary' : 'ghost'}
              />
            </View>
          ))}
        </View>

        <PrimaryButton
          title="품목 추가"
          onPress={() => {
            if (!form.name.trim()) {
              Alert.alert('입력 필요', '품목 이름을 입력해 주세요.');
              return;
            }
            addConsumable({
              name: form.name.trim(),
              emoji: form.emoji.trim() || '📦',
              section: form.section,
            });
            setForm(defaultForm);
          }}
        />
      </SectionCard>

      <SectionCard title="등록된 품목">
        {consumables.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <View style={styles.itemTitleRow}>
                <Text style={styles.itemTitle}>{item.emoji} {item.name}</Text>
                <View style={[styles.locationBadge, item.section === 'fridge' ? styles.locationFridge : styles.locationShelf]}>
                  <Text style={[styles.locationBadgeText, item.section === 'shelf' && styles.locationShelfText]}>{item.section === 'fridge' ? '냉장고' : '선반'}</Text>
                </View>
              </View>
              <Text style={styles.itemSubtitle}>보관 위치를 바꾸거나, 빠르게 새 구매를 하나 등록할 수 있어요.</Text>
            </View>
            <View style={styles.itemActions}>
              <View style={styles.smallButton}>
                <PrimaryButton
                  title={item.section === 'fridge' ? '선반으로 이동' : '냉장고로 이동'}
                  variant="ghost"
                  compact
                  onPress={() => updateConsumable(item.id, { section: item.section === 'fridge' ? 'shelf' : 'fridge' })}
                />
              </View>
              <View style={styles.smallButton}>
                <PrimaryButton title="구매 1개 등록" onPress={() => addPurchase({ consumableId: item.id, quantity: 1 })} compact />
              </View>
              <View style={styles.smallButton}>
                <PrimaryButton title="삭제" variant="danger" compact onPress={() => deleteConsumable(item.id)} />
              </View>
            </View>
          </View>
        ))}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  formRow: {
    flexDirection: 'row',
    gap: 10,
  },
  emojiInputWrap: {
    width: 88,
    gap: 6,
  },
  nameInputWrap: {
    flex: 1,
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '800',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: colors.surfaceAlt,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 10,
  },
  segmentButtonWrap: {
    flex: 1,
  },
  itemRow: {
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemInfo: {
    gap: 6,
  },
  itemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.text,
    flex: 1,
  },
  itemSubtitle: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
  },
  locationBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  locationFridge: {
    backgroundColor: colors.fridge,
  },
  locationShelf: {
    backgroundColor: colors.shelf,
  },
  locationBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primarySoftText,
  },
  locationShelfText: {
    color: '#6D46D6',
  },
  itemActions: {
    gap: 8,
  },
  smallButton: {
    width: '100%',
  },
});
