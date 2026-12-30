import { useEffect, useMemo, useState } from "react";
import { SectionList, StyleSheet, Text, View } from "react-native";

import { router } from "expo-router";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { RecipeCard } from "@/components/recipe-card";
import { listContentStyle, Loading, Screen, ScreenHeader } from "@/components/screen";
import { useAppSettings } from "@/context/app-settings-context";
import { useRecipeHistory } from "@/context/recipe-history-context";
import { formatDate } from "@/lib/text";
import { contentMaxWidth, palette, radius, spacing } from "@/lib/theme";
import { StoredRecipe } from "@/types/domain";

const undoWindowMs = 8000;

export default function HistoryScreen() {
  const { locale, ready: settingsReady, strings } = useAppSettings();
  const { recipes, historyRecipes, ready, clearHistory, restoreRecipes } = useRecipeHistory();
  const [undoSnapshot, setUndoSnapshot] = useState<StoredRecipe[] | null>(null);

  useEffect(() => {
    if (!undoSnapshot) {
      return;
    }

    const timeoutId = setTimeout(() => setUndoSnapshot(null), undoWindowMs);
    return () => clearTimeout(timeoutId);
  }, [undoSnapshot]);

  const sections = useMemo(() => {
    const byDate = new Map<string, StoredRecipe[]>();

    for (const recipe of historyRecipes) {
      const date = formatDate(locale, recipe.createdAt);
      byDate.set(date, [...(byDate.get(date) ?? []), recipe]);
    }

    return Array.from(byDate, ([title, data]) => ({ title, data }));
  }, [historyRecipes, locale]);

  if (!settingsReady || !ready) {
    return <Loading />;
  }

  const handleClear = () => {
    setUndoSnapshot(recipes);
    clearHistory();
  };

  const handleUndo = () => {
    if (undoSnapshot) {
      // Keep anything that changed or was generated since the history was cleared.
      const snapshotIds = new Set(undoSnapshot.map((recipe) => recipe.id));
      restoreRecipes([...recipes.filter((recipe) => !snapshotIds.has(recipe.id)), ...undoSnapshot]);
    }
    setUndoSnapshot(null);
  };

  return (
    <Screen>
      <ScreenHeader
        title={strings.tabs.history}
        action={
          historyRecipes.length > 0 ? (
            <Button variant="text" label={strings.history.clear} onPress={handleClear} />
          ) : null
        }
      />
      <SectionList
        sections={sections}
        keyExtractor={(recipe) => recipe.id}
        renderItem={({ item }) => <RecipeCard recipe={item} />}
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" style={styles.date}>
            {section.title}
          </Text>
        )}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={listContentStyle}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title={strings.history.emptyTitle}
            text={strings.history.emptyText}
            actionLabel={strings.ideas.goCook}
            onAction={() => router.navigate("/")}
          />
        }
      />
      {undoSnapshot ? (
        <View accessibilityLiveRegion="polite" style={styles.toast}>
          <Text style={styles.toastText}>{strings.history.cleared}</Text>
          <Button variant="textOnDark" label={strings.history.undo} onPress={handleUndo} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  date: { color: palette.inkMuted, fontSize: 14, fontWeight: "600", paddingTop: spacing.xs },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    alignSelf: "center",
    width: "92%",
    maxWidth: contentMaxWidth - spacing.xxl,
    marginBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radius.md,
    backgroundColor: palette.teal
  },
  toastText: { flex: 1, color: palette.onTeal, fontSize: 14, lineHeight: 20 }
});
