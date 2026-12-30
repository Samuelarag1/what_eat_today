import { FlatList, StyleSheet, Text, View } from "react-native";

import { router, useLocalSearchParams } from "expo-router";

import { EmptyState } from "@/components/empty-state";
import { RecipeCard } from "@/components/recipe-card";
import { listContentStyle, Loading, Screen, ScreenHeader } from "@/components/screen";
import { useAppSettings } from "@/context/app-settings-context";
import { useRecipeHistory } from "@/context/recipe-history-context";
import { ingredientMap } from "@/data/ingredients";
import { apiUrl } from "@/lib/recipe-api";
import { formatList } from "@/lib/text";
import { palette, radius, spacing } from "@/lib/theme";

export default function IdeasScreen() {
  const { batch } = useLocalSearchParams<{ batch?: string }>();
  const { locale, ready: settingsReady, strings } = useAppSettings();
  const { recipes, ready } = useRecipeHistory();

  if (!settingsReady || !ready) {
    return <Loading />;
  }

  const ideas = recipes.filter((recipe) => recipe.batchId === batch);
  const names = (ideas[0]?.selectedIngredientIds ?? []).flatMap(
    (id) => ingredientMap.get(id)?.label[locale].toLowerCase() ?? []
  );

  return (
    <Screen edges={["top", "bottom"]}>
      <ScreenHeader back title={ideas.length > 0 ? strings.ideas.title(ideas.length) : ""} />
      <FlatList
        data={ideas}
        keyExtractor={(recipe) => recipe.id}
        renderItem={({ item }) => <RecipeCard recipe={item} />}
        contentContainerStyle={listContentStyle}
        ListHeaderComponent={
          names.length > 0 ? (
            <View style={styles.intro}>
              <Text style={styles.ingredients}>
                {strings.ideas.with} {formatList(locale, names)}.
              </Text>
              {apiUrl && !ideas[0].generated ? <Text style={styles.notice}>{strings.ideas.offlineNotice}</Text> : null}
            </View>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            icon="restaurant-outline"
            title={strings.ideas.missingTitle}
            text={strings.ideas.missingText}
            actionLabel={strings.ideas.goCook}
            onAction={() => router.replace("/")}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.sm },
  notice: {
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: palette.amberSoft,
    color: palette.ink,
    fontSize: 15,
    lineHeight: 22
  },
  ingredients: { color: palette.inkMuted, fontSize: 16, lineHeight: 24 }
});
