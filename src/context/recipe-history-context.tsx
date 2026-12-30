import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import { readJson, storageKeys, writeJson } from "@/lib/storage";
import { StoredRecipe } from "@/types/domain";

type RecipeHistoryContextValue = {
  recipes: StoredRecipe[];
  favoriteRecipes: StoredRecipe[];
  historyRecipes: StoredRecipe[];
  ready: boolean;
  addGeneratedBatch: (recipes: StoredRecipe[]) => void;
  toggleFavorite: (recipeId: string) => void;
  clearHistory: () => void;
  restoreRecipes: (recipes: StoredRecipe[]) => void;
};

const historyLimit = 60;

/** Trims old history but never drops a favorite. */
function trimHistory(recipes: StoredRecipe[]) {
  let kept = 0;
  return recipes.filter((recipe) => recipe.isFavorite || ++kept <= historyLimit);
}

const RecipeHistoryContext = createContext<RecipeHistoryContextValue | undefined>(undefined);

export function RecipeHistoryProvider({ children }: { children: React.ReactNode }) {
  const [recipes, setRecipes] = useState<StoredRecipe[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const storedRecipes = await readJson<StoredRecipe[]>(storageKeys.recipes, []);

      if (!active) {
        return;
      }

      setRecipes(Array.isArray(storedRecipes) ? storedRecipes : []);
      setReady(true);
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  const addGeneratedBatch = useCallback(
    (nextBatch: StoredRecipe[]) => {
      setRecipes((previousRecipes) => {
        const nextRecipes = trimHistory([...nextBatch, ...previousRecipes]);
        void writeJson(storageKeys.recipes, nextRecipes);
        return nextRecipes;
      });
    },
    []
  );

  const toggleFavorite = useCallback(
    (recipeId: string) => {
      setRecipes((previousRecipes) => {
        const nextRecipes = previousRecipes.map((recipe) =>
          recipe.id === recipeId
            ? { ...recipe, isFavorite: !recipe.isFavorite, hiddenFromHistory: false }
            : recipe
        );

        void writeJson(storageKeys.recipes, nextRecipes);
        return nextRecipes;
      });
    },
    []
  );

  const restoreRecipes = useCallback((nextRecipes: StoredRecipe[]) => {
    setRecipes(nextRecipes);
    void writeJson(storageKeys.recipes, nextRecipes);
  }, []);

  const clearHistory = useCallback(() => {
    setRecipes((previousRecipes) => {
      const nextRecipes = previousRecipes
        .filter((recipe) => recipe.isFavorite)
        .map((recipe) => ({ ...recipe, hiddenFromHistory: true }));

      void writeJson(storageKeys.recipes, nextRecipes);
      return nextRecipes;
    });
  }, []);

  const value = useMemo<RecipeHistoryContextValue>(
    () => ({
      recipes,
      favoriteRecipes: recipes.filter((recipe) => recipe.isFavorite),
      historyRecipes: recipes.filter((recipe) => !recipe.hiddenFromHistory),
      ready,
      addGeneratedBatch,
      toggleFavorite,
      clearHistory,
      restoreRecipes
    }),
    [recipes, ready, addGeneratedBatch, toggleFavorite, clearHistory, restoreRecipes]
  );

  return <RecipeHistoryContext.Provider value={value}>{children}</RecipeHistoryContext.Provider>;
}

export function useRecipeHistory() {
  const context = useContext(RecipeHistoryContext);

  if (!context) {
    throw new Error("useRecipeHistory must be used within RecipeHistoryProvider");
  }

  return context;
}
