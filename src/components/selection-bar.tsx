import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/button";
import { useAppSettings } from "@/context/app-settings-context";
import { ingredientMap, minimumIngredientsForRecipes } from "@/data/ingredients";
import { contentMaxWidth, palette, radius, spacing } from "@/lib/theme";

type SelectionBarProps = {
  selectedIds: string[];
  onRemove: (ingredientId: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  generating: boolean;
  onCancel: () => void;
};

export function SelectionBar({ selectedIds, onRemove, onClear, onSubmit, generating, onCancel }: SelectionBarProps) {
  const { locale, strings } = useAppSettings();
  const ready = selectedIds.length >= minimumIngredientsForRecipes;

  return (
    <View style={styles.bar}>
      <View style={styles.column}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          {selectedIds.map((id) => {
            const ingredient = ingredientMap.get(id);

            return ingredient ? (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityLabel={`${strings.cook.remove} ${ingredient.label[locale]}`}
                hitSlop={{ top: 6, bottom: 6 }}
                onPress={() => onRemove(id)}
                style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
              >
                <Text style={styles.pillLabel}>
                  {ingredient.emoji} {ingredient.label[locale]}
                </Text>
                <Ionicons name="close" size={16} color={palette.ink} />
              </Pressable>
            ) : null;
          })}
        </ScrollView>
        {generating ? (
          <View style={styles.actions}>
            <View accessibilityLiveRegion="polite" style={styles.progress}>
              <ActivityIndicator color={palette.teal} />
              <Text style={styles.progressText}>{strings.cook.generating}</Text>
            </View>
            <Button variant="text" label={strings.cook.cancel} onPress={onCancel} />
          </View>
        ) : (
          <View style={styles.actions}>
            <Button variant="text" label={strings.cook.clearSelection} onPress={onClear} />
            <Button
              grow
              disabled={!ready}
              label={ready ? strings.cook.seeIdeas : strings.cook.pickOneMore}
              onPress={onSubmit}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: palette.surface, borderTopWidth: 1, borderTopColor: palette.border },
  column: {
    width: "100%",
    maxWidth: contentMaxWidth,
    alignSelf: "center",
    paddingVertical: spacing.sm,
    gap: spacing.sm
  },
  pills: { paddingHorizontal: spacing.md, gap: spacing.xs },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: palette.amberSoft
  },
  pillLabel: { color: palette.ink, fontSize: 14, fontWeight: "500" },
  pressed: { opacity: 0.6 },
  progress: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  progressText: { flexShrink: 1, color: palette.ink, fontSize: 16, fontWeight: "600" },
  actions: { flexDirection: "row", gap: spacing.xs, paddingHorizontal: spacing.md }
});
