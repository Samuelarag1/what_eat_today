import { useDeferredValue, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { router } from "expo-router";

import { EmptyState } from "@/components/empty-state";
import { FilterChip } from "@/components/filter-chip";
import { IngredientChip } from "@/components/ingredient-chip";
import { LanguageToggle } from "@/components/language-toggle";
import { Loading, Screen } from "@/components/screen";
import { SearchField } from "@/components/search-field";
import { SelectionBar } from "@/components/selection-bar";
import { useAppSettings } from "@/context/app-settings-context";
import { useRecipeHistory } from "@/context/recipe-history-context";
import { ingredients } from "@/data/ingredients";
import { apiUrl, fetchRecipeBatch } from "@/lib/recipe-api";
import { buildRecipeBatch } from "@/lib/recipe-generator";
import { normalizeText } from "@/lib/text";
import { contentMaxWidth, displayFont, palette, spacing } from "@/lib/theme";
import { IngredientCategory, Locale, StoredRecipe } from "@/types/domain";

const categoryOrder: IngredientCategory[] = [
  "protein",
  "vegetable",
  "carb",
  "dairy",
  "legume",
  "fruit",
  "herb",
  "condiment"
];

const selectionKey = (ids: string[]) => [...ids].sort().join();

/** Returns the latest batch when it already answers the same selection. */
function findReusableBatch(history: StoredRecipe[], selectedIds: string[], locale: Locale) {
  const batchId = history[0]?.batchId;
  const latest = history.filter((recipe) => recipe.batchId === batchId);
  const sameSelection =
    latest.length > 1 && selectionKey(latest[0].selectedIngredientIds) === selectionKey(selectedIds);
  // Basic ideas made without a connection are not reused, so trying again asks the server.
  const upToDate = latest.every((recipe) => (apiUrl ? recipe.generated?.locale === locale : !recipe.generated));

  return sameSelection && upToDate ? batchId : undefined;
}

export default function CookScreen() {
  const { locale, ready: settingsReady, setLocale, strings } = useAppSettings();
  const { historyRecipes, ready: historyReady, addGeneratedBatch } = useRecipeHistory();
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState<IngredientCategory | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const deferredSearchTerm = useDeferredValue(searchTerm);

  const groups = useMemo(() => {
    const query = normalizeText(deferredSearchTerm);

    return categoryOrder
      .filter((item) => query || !category || item === category)
      .map((item) => ({
        category: item,
        items: ingredients.filter(
          (ingredient) =>
            ingredient.category === item &&
            normalizeText([ingredient.label.es, ingredient.label.en, ...(ingredient.aliases ?? [])].join(" ")).includes(query)
        )
      }))
      .filter((group) => group.items.length > 0);
  }, [deferredSearchTerm, category]);

  if (!settingsReady || !historyReady) {
    return <Loading />;
  }

  const cancelRequest = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setGenerating(false);
  };

  const toggleIngredient = (ingredientId: string) => {
    cancelRequest();
    setSelectedIds((previous) =>
      previous.includes(ingredientId) ? previous.filter((id) => id !== ingredientId) : [...previous, ingredientId]
    );
  };

  const openIdeas = (batchId: string) => router.push({ pathname: "/ideas", params: { batch: batchId } });

  const showIdeas = async () => {
    const reusableBatchId = findReusableBatch(historyRecipes, selectedIds, locale);

    if (reusableBatchId) {
      openIdeas(reusableBatchId);
      return;
    }

    let batch: StoredRecipe[] | null = null;

    if (apiUrl) {
      const request = new AbortController();
      requestRef.current = request;
      setGenerating(true);
      batch = await fetchRecipeBatch(selectedIds, locale, request.signal).catch(() => null);

      if (request.signal.aborted) {
        return;
      }

      setGenerating(false);
    }

    const nextBatch = batch ?? buildRecipeBatch(selectedIds);
    addGeneratedBatch(nextBatch);
    openIdeas(nextBatch[0].batchId);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setCategory(null);
  };

  return (
    <Screen>
      <ScrollView
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.content}
      >
        <View style={[styles.column, styles.header]}>
          <View style={styles.headerRow}>
            <Text accessibilityRole="header" style={styles.title}>
              {strings.cook.title}
            </Text>
            <LanguageToggle locale={locale} onChange={setLocale} />
          </View>
          <Text style={styles.subtitle}>{strings.cook.subtitle}</Text>
        </View>

        <View style={styles.sticky}>
          <View style={[styles.column, styles.gutter]}>
            <SearchField
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholder={strings.cook.searchPlaceholder}
              clearLabel={strings.cook.clearSearch}
            />
          </View>
          {searchTerm ? null : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.column}
              contentContainerStyle={styles.filters}
            >
              <FilterChip label={strings.cook.allCategories} selected={!category} onPress={() => setCategory(null)} />
              {categoryOrder.map((item) => (
                <FilterChip
                  key={item}
                  label={strings.categories[item]}
                  selected={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={[styles.column, styles.gutter, styles.groups]}>
          {groups.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title={strings.cook.emptySearchTitle}
              text={strings.cook.emptySearchText}
              actionLabel={strings.cook.showAll}
              onAction={resetFilters}
            />
          ) : (
            groups.map((group) => (
              <View key={group.category} style={styles.group}>
                <Text accessibilityRole="header" style={styles.groupTitle}>
                  {strings.categories[group.category]}
                </Text>
                <View style={styles.chips}>
                  {group.items.map((ingredient) => (
                    <IngredientChip
                      key={ingredient.id}
                      emoji={ingredient.emoji}
                      label={ingredient.label[locale]}
                      selected={selectedIds.includes(ingredient.id)}
                      onPress={() => toggleIngredient(ingredient.id)}
                    />
                  ))}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {selectedIds.length > 0 ? (
        <SelectionBar
          selectedIds={selectedIds}
          onRemove={toggleIngredient}
          onClear={() => setSelectedIds([])}
          generating={generating}
          onCancel={cancelRequest}
          onSubmit={showIdeas}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  column: { width: "100%", maxWidth: contentMaxWidth, alignSelf: "center" },
  gutter: { paddingHorizontal: spacing.md },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.xs, gap: spacing.xs },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacing.md },
  title: { flex: 1, color: palette.ink, fontFamily: displayFont, fontSize: 34, lineHeight: 38 },
  subtitle: { color: palette.inkMuted, fontSize: 16, lineHeight: 24 },
  sticky: { backgroundColor: palette.background, paddingVertical: spacing.xs, gap: spacing.xs },
  filters: { paddingHorizontal: spacing.md, gap: spacing.xs },
  groups: { paddingTop: spacing.sm, gap: spacing.xl },
  group: { gap: spacing.sm },
  groupTitle: { color: palette.ink, fontSize: 17, fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }
});
