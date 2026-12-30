import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";

import { EmptyState } from "@/components/empty-state";
import { FavoriteButton } from "@/components/favorite-button";
import { RecipeMeta } from "@/components/recipe-meta";
import { Loading, Screen, ScreenHeader } from "@/components/screen";
import { useAppSettings } from "@/context/app-settings-context";
import { useRecipeHistory } from "@/context/recipe-history-context";
import { materializeRecipe } from "@/lib/recipe-generator";
import { contentMaxWidth, displayFont, palette, radius, spacing, touchTarget } from "@/lib/theme";

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { locale, ready: settingsReady, strings } = useAppSettings();
  const { recipes, ready } = useRecipeHistory();
  const [doneSteps, setDoneSteps] = useState<number[]>([]);

  if (!settingsReady || !ready) {
    return <Loading />;
  }

  const stored = recipes.find((recipe) => recipe.id === id);

  if (!stored) {
    return (
      <Screen edges={["top", "bottom"]}>
        <ScreenHeader back title="" />
        <EmptyState
          icon="restaurant-outline"
          title={strings.recipe.missingTitle}
          text={strings.recipe.missingText}
          actionLabel={strings.ideas.goCook}
          onAction={() => router.replace("/")}
        />
      </Screen>
    );
  }

  const recipe = materializeRecipe(stored, locale);

  const toggleStep = (index: number) => {
    setDoneSteps((previous) =>
      previous.includes(index) ? previous.filter((item) => item !== index) : [...previous, index]
    );
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <ScreenHeader back title="" action={<FavoriteButton recipeId={recipe.id} active={recipe.isFavorite} />} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text accessibilityRole="header" style={styles.title}>
            {recipe.title}
          </Text>
          <Text style={styles.summary}>{recipe.summary}</Text>
          <RecipeMeta recipe={recipe} />
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {strings.recipe.ingredients}
            {recipe.servings ? ` · ${recipe.servings} ${strings.recipe.servings}` : ""}
          </Text>
          <View style={styles.ingredients}>
            {recipe.ingredients.map((ingredient) => (
              <View key={ingredient.id} style={styles.ingredient}>
                <Text accessible={false} style={styles.emoji}>
                  {ingredient.emoji}
                </Text>
                <Text style={styles.ingredientName}>
                  {ingredient.name}
                  {ingredient.quantity ? <Text style={styles.quantity}> {ingredient.quantity}</Text> : null}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.note}>{strings.recipe.pantryNote}</Text>
        </View>

        <View style={styles.section}>
          <View>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              {strings.recipe.steps}
            </Text>
            <Text style={styles.note}>{strings.recipe.stepsHint}</Text>
          </View>
          <View>
            {recipe.steps.map((step, index) => {
              const done = doneSteps.includes(index);

              return (
                <Pressable
                  key={step}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  aria-checked={done}
                  accessibilityLabel={`${index + 1}. ${step}`}
                  onPress={() => toggleStep(index)}
                  style={({ pressed }) => [styles.step, pressed && styles.pressed]}
                >
                  <View style={[styles.stepNumber, done && styles.stepNumberDone]}>
                    {done ? (
                      <Ionicons name="checkmark" size={18} color={palette.onTeal} />
                    ) : (
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    )}
                  </View>
                  <Text style={[styles.stepText, done && styles.stepTextDone]}>{step}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {stored.generated ? <Text style={styles.note}>{strings.recipe.aiNote}</Text> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: contentMaxWidth,
    alignSelf: "center",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.xxl
  },
  intro: { gap: spacing.sm },
  title: { color: palette.ink, fontFamily: displayFont, fontSize: 32, lineHeight: 37 },
  summary: { color: palette.inkMuted, fontSize: 16, lineHeight: 24 },
  section: { gap: spacing.sm },
  sectionTitle: { color: palette.ink, fontSize: 20, fontWeight: "700", lineHeight: 28 },
  note: { color: palette.inkMuted, fontSize: 14, lineHeight: 20 },
  ingredients: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  ingredient: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: palette.surface
  },
  emoji: { fontSize: 20 },
  quantity: { fontWeight: "700" },
  ingredientName: { flexShrink: 1, color: palette.ink, fontSize: 16 },
  step: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    minHeight: touchTarget,
    paddingVertical: spacing.sm
  },
  pressed: { opacity: 0.6 },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.amber
  },
  stepNumberDone: { backgroundColor: palette.teal },
  stepNumberText: { color: palette.ink, fontSize: 16, fontWeight: "700" },
  stepText: { flex: 1, color: palette.ink, fontSize: 17, lineHeight: 26, paddingTop: 3 },
  stepTextDone: { color: palette.inkMuted, textDecorationLine: "line-through" }
});
