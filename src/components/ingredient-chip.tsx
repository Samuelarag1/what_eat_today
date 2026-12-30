import { Pressable, StyleSheet, Text } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { palette, radius, spacing, touchTarget } from "@/lib/theme";

type IngredientChipProps = {
  emoji: string;
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function IngredientChip({ emoji, label, selected, onPress }: IngredientChipProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.label}>{label}</Text>
      <Ionicons
        name={selected ? "checkmark-circle" : "add"}
        size={18}
        color={selected ? palette.teal : palette.inkMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: touchTarget,
    paddingLeft: spacing.sm,
    paddingRight: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: palette.surface
  },
  selected: { borderColor: palette.teal, backgroundColor: palette.amberSoft },
  pressed: { opacity: 0.7 },
  emoji: { fontSize: 20 },
  label: { color: palette.ink, fontSize: 16, fontWeight: "500" }
});
