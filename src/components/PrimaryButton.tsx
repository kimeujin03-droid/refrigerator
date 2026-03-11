import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors } from '../theme';

export function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  compact = false,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        variantStyles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.label, labelStyles[variant], disabled && styles.disabledLabel]}>{title}</Text>
    </Pressable>
  );
}

const variantStyles: Record<'primary' | 'secondary' | 'danger' | 'ghost', ViewStyle> = {
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  ghost: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
};

const labelStyles = {
  primary: { color: '#FFFFFF' },
  secondary: { color: colors.primarySoftText },
  danger: { color: colors.danger },
  ghost: { color: colors.text },
};

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  compact: {
    minHeight: 38,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
  },
  disabled: {
    opacity: 0.45,
  },
  disabledLabel: {
    color: '#FFFFFF',
  },
  pressed: {
    transform: [{ scale: 0.985 }],
  },
});
