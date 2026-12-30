import { Pressable, StyleSheet, Text } from "react-native";

import { palette, radius, spacing, touchTarget } from "@/lib/theme";

type ButtonProps = {
  label: string;
  variant?: "primary" | "text" | "textOnDark";
  disabled?: boolean;
  grow?: boolean;
  onPress: () => void;
};

export function Button({ label, variant = "primary", disabled = false, grow = false, onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" && styles.primary,
        grow && styles.grow,
        disabled && styles.disabled,
        pressed && styles.pressed
      ]}
    >
      <Text style={[styles.label, variant === "textOnDark" && styles.labelOnDark, disabled && styles.labelDisabled]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md
  },
  primary: { backgroundColor: palette.amber, paddingHorizontal: spacing.xl },
  grow: { flex: 1 },
  disabled: { backgroundColor: palette.disabled },
  pressed: { opacity: 0.7 },
  label: { color: palette.ink, fontSize: 16, fontWeight: "700" },
  labelOnDark: { color: palette.amber },
  labelDisabled: { color: palette.inkMuted }
});
