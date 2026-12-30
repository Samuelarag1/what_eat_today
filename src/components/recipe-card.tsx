import { Pressable, StyleSheet, Text, View } from "react-native";

import { router } from "expo-router";

import { FavoriteButton } from "@/components/favorite-button";
import { RecipeMeta } from "@/components/recipe-meta";
import { useAppSettings } from "@/context/app-settings-context";
import { materializeRecipe } from "@/lib/recipe-generator";
import { cardShadow, palette, radius, spacing } from "@/lib/theme";
import { StoredRecipe } from "@/types/domain";

export function RecipeCard({ recipe: stored }: { recipe: StoredRecipe }) {
  const { locale } = useAppSettings();
  const recipe = materializeRecipe(stored, locale);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={recipe.title}
        onPress={() => router.push({ pathname: "/receta", params: { id: recipe.id } })}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <Text accessible={false} style={styles.emojis}>
          {recipe.ingredients.map((ingredient) => ingredient.emoji).join(" ")}
        </Text>
        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.summary}>{recipe.summary}</Text>
        <RecipeMeta recipe={recipe} />
      </Pressable>
      <View style={styles.favorite}>
        <FavoriteButton recipeId={recipe.id} active={recipe.isFavorite} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, backgroundColor: palette.surface, ...cardShadow },
  main: { padding: spacing.md, gap: spacing.xs, borderRadius: radius.lg },
  pressed: { backgroundColor: palette.surfaceMuted },
  emojis: { fontSize: 24, lineHeight: 32, paddingRight: 48 },
  title: { color: palette.ink, fontSize: 19, lineHeight: 25, fontWeight: "700" },
  summary: { color: palette.inkMuted, fontSize: 15, lineHeight: 22 },
  favorite: { position: "absolute", top: spacing.xxs, right: spacing.xxs }
});
