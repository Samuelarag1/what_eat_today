export type Locale = "es" | "en";

export type IngredientCategory =
  | "vegetable"
  | "protein"
  | "carb"
  | "legume"
  | "dairy"
  | "fruit"
  | "condiment"
  | "herb";

export type RecipeDifficultyKey = "easy" | "medium";

export type RecipeBadgeKey =
  | "fast"
  | "balanced"
  | "fresh"
  | "comfort"
  | "protein"
  | "sweet"
  | "veggie"
  | "mealprep";

export type RecipeTemplateId =
  | "quick-omelette"
  | "smart-toast"
  | "pasta-pan"
  | "rice-bowl"
  | "fresh-salad"
  | "wrap-combo"
  | "potato-skillet"
  | "legume-stew"
  | "protein-plate"
  | "smoothie-break"
  | "sweet-griddle"
  | "pantry-mix";

export interface LocalizedText {
  es: string;
  en: string;
}

export interface Ingredient {
  id: string;
  emoji: string;
  label: LocalizedText;
  category: IngredientCategory;
  tags: string[];
  /** Other names people may search for. */
  aliases?: string[];
}

/** A recipe written by the server, in the language the app had at that moment. */
export interface GeneratedRecipe {
  locale: Locale;
  title: string;
  summary: string;
  servings: number;
  durationMinutes: number;
  difficulty: RecipeDifficultyKey;
  badge: RecipeBadgeKey;
  ingredients: { id: string; quantity: string }[];
  steps: string[];
}

export interface StoredRecipe {
  id: string;
  batchId: string;
  /** Set on recipes made on the device. */
  templateId?: RecipeTemplateId;
  /** Set on recipes made by the server. */
  generated?: GeneratedRecipe;
  ingredientIds: string[];
  selectedIngredientIds: string[];
  createdAt: string;
  isFavorite: boolean;
  /** Favorite kept after the user cleared the history. */
  hiddenFromHistory?: boolean;
}

export interface MaterializedRecipe {
  id: string;
  batchId: string;
  title: string;
  summary: string;
  ingredients: { id: string; emoji: string; name: string; quantity?: string }[];
  servings?: number;
  steps: string[];
  durationMinutes: number;
  difficulty: RecipeDifficultyKey;
  badgeKeys: RecipeBadgeKey[];
  createdAt: string;
  isFavorite: boolean;
}

export interface RecipeTemplateContext {
  selectedIds: string[];
  selectedIngredients: Ingredient[];
  byCategory: Partial<Record<IngredientCategory, Ingredient[]>>;
}

type StringMap<Keys extends string> = Record<Keys, string>;

export interface AppStrings {
  tabs: StringMap<"cook" | "favorites" | "history">;
  cook: StringMap<
    | "title"
    | "subtitle"
    | "searchPlaceholder"
    | "clearSearch"
    | "allCategories"
    | "emptySearchTitle"
    | "emptySearchText"
    | "showAll"
    | "clearSelection"
    | "remove"
    | "seeIdeas"
    | "pickOneMore"
    | "generating"
    | "cancel"
  >;
  ideas: StringMap<"offlineNotice" | "with" | "missingTitle" | "missingText" | "goCook"> & {
    title: (count: number) => string;
  };
  favorites: StringMap<"emptyTitle" | "emptyText">;
  history: StringMap<"clear" | "cleared" | "undo" | "emptyTitle" | "emptyText">;
  recipe: StringMap<
    | "ingredients"
    | "steps"
    | "stepsHint"
    | "pantryNote"
    | "servings"
    | "aiNote"
    | "back"
    | "addFavorite"
    | "removeFavorite"
    | "minutes"
    | "difficultyEasy"
    | "difficultyMedium"
    | "missingTitle"
    | "missingText"
  >;
  categories: Record<IngredientCategory, string>;
  badges: Record<RecipeBadgeKey, string>;
}
