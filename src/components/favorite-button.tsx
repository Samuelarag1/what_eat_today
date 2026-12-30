import { IconButton } from "@/components/icon-button";
import { useAppSettings } from "@/context/app-settings-context";
import { useRecipeHistory } from "@/context/recipe-history-context";
import { palette } from "@/lib/theme";

export function FavoriteButton({ recipeId, active }: { recipeId: string; active: boolean }) {
  const { strings } = useAppSettings();
  const { toggleFavorite } = useRecipeHistory();

  return (
    <IconButton
      icon={active ? "heart" : "heart-outline"}
      color={active ? palette.clay : palette.inkMuted}
      label={active ? strings.recipe.removeFavorite : strings.recipe.addFavorite}
      onPress={() => toggleFavorite(recipeId)}
    />
  );
}
