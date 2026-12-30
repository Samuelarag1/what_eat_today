import { ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/button";
import { palette, spacing } from "@/lib/theme";

type EmptyStateProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
};

export function EmptyState({ icon, title, text, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={44} color={palette.inkMuted} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      <Button label={actionLabel} onPress={onAction} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: spacing.sm, paddingVertical: spacing.xxl * 2, paddingHorizontal: spacing.xl },
  title: { color: palette.ink, fontSize: 20, fontWeight: "700", textAlign: "center" },
  text: { color: palette.inkMuted, fontSize: 16, lineHeight: 24, textAlign: "center", marginBottom: spacing.xs }
});
