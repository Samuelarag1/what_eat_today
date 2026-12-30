import { FlatList } from "react-native";

import { router } from "expo-router";

import { EmptyState } from "@/components/empty-state";
import { RecipeCard } from "@/components/recipe-card";
import { listContentStyle, Loading, Screen, ScreenHeader } from "@/components/screen";
import { useAppSettings } from "@/context/app-settings-context";
import { useRecipeHistory } from "@/context/recipe-history-context";

export default function FavoritesScreen() {
  const { ready: settingsReady, strings } = useAppSettings();
  const { favoriteRecipes, ready } = useRecipeHistory();

  if (!settingsReady || !ready) {
    return <Loading />;
  }

  return (
    <Screen>
      <ScreenHeader title={strings.tabs.favorites} />
      <FlatList
        data={favoriteRecipes}
        keyExtractor={(recipe) => recipe.id}
        renderItem={({ item }) => <RecipeCard recipe={item} />}
        contentContainerStyle={listContentStyle}
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title={strings.favorites.emptyTitle}
            text={strings.favorites.emptyText}
            actionLabel={strings.ideas.goCook}
            onAction={() => router.navigate("/")}
          />
        }
      />
    </Screen>
  );
}
