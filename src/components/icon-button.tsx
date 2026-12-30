import { ComponentProps } from "react";
import { Pressable, StyleSheet } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { palette, radius, touchTarget } from "@/lib/theme";

type IconButtonProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  color?: string;
  onPress: () => void;
};

export function IconButton({ icon, label, color = palette.ink, onPress }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={24} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill
  },
  pressed: { backgroundColor: palette.surfaceMuted }
});
