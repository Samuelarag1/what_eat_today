import { Pressable, StyleSheet, Text } from "react-native";

import { palette, radius, spacing, touchTarget } from "@/lib/theme";

type FilterChipProps = { label: string; selected: boolean; onPress: () => void };

export function FilterChip({ label, selected, onPress }: FilterChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: touchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceMuted
  },
  selected: { backgroundColor: palette.teal },
  pressed: { opacity: 0.7 },
  label: { color: palette.ink, fontSize: 15, fontWeight: "600" },
  labelSelected: { color: palette.onTeal }
});
