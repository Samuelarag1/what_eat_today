import Constants from "expo-constants";
import { Platform } from "react-native";

import { createRecipeId } from "@/lib/recipe-generator";
import { GeneratedRecipe, Locale, StoredRecipe } from "@/types/domain";

const developmentPort = 8787;
const requestTimeoutMs = 30_000;

function getApiUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  if (!__DEV__) {
    return null;
  }

  // The phone reaches the development server through the same address it loaded the app from.
  const host = Platform.OS === "web" ? globalThis.location?.hostname : Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:${developmentPort}` : null;
}

export const apiUrl = getApiUrl();

/** Asks the server for recipes. Throws when there is no connection, no answer in time, or no recipes. */
export async function fetchRecipeBatch(
  selectedIngredientIds: string[],
  locale: Locale,
  signal: AbortSignal
): Promise<StoredRecipe[]> {
  if (!apiUrl) {
    throw new Error("The recipe server is not configured");
  }

  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeoutId = setTimeout(abort, requestTimeoutMs);
  signal.addEventListener("abort", abort);

  try {
    const response = await fetch(`${apiUrl}/v1/ideas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredientIds: selectedIngredientIds, locale }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`The recipe server answered ${response.status}`);
    }

    const { recipes } = (await response.json()) as { recipes?: Omit<GeneratedRecipe, "locale">[] };

    if (!Array.isArray(recipes) || recipes.length === 0) {
      throw new Error("The recipe server sent no recipes");
    }

    const batchId = createRecipeId("batch");
    const createdAt = new Date().toISOString();

    return recipes.map((recipe) => ({
      id: createRecipeId("recipe"),
      batchId,
      ingredientIds: recipe.ingredients.map((ingredient) => ingredient.id),
      selectedIngredientIds,
      createdAt,
      isFavorite: false,
      generated: { ...recipe, locale }
    }));
  } finally {
    clearTimeout(timeoutId);
    signal.removeEventListener("abort", abort);
  }
}
