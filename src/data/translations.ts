import { AppStrings, Locale } from "@/types/domain";

export const translations: Record<Locale, AppStrings> = {
  es: {
    tabs: { cook: "Cocinar", favorites: "Favoritas", history: "Historial" },
    cook: {
      title: "¿Qué comemos hoy?",
      subtitle: "Marcá lo que tenés en casa y te damos ideas.",
      searchPlaceholder: "Buscar ingrediente",
      clearSearch: "Borrar búsqueda",
      allCategories: "Todo",
      emptySearchTitle: "No encontramos ese ingrediente",
      emptySearchText: "Probá con otro nombre o mirá la lista completa.",
      showAll: "Ver todos",
      clearSelection: "Limpiar",
      remove: "Quitar",
      seeIdeas: "Ver ideas",
      pickOneMore: "Elegí 1 más",
      generating: "Pensando recetas…",
      cancel: "Cancelar"
    },
    ideas: {
      title: (count) => (count === 1 ? "Una idea para hoy" : `${count} ideas para hoy`),
      with: "Con",
      offlineNotice: "No pudimos conectarnos, así que te dejamos ideas básicas, sin cantidades. Volvé a intentar en un rato.",
      missingTitle: "Estas ideas ya no están",
      missingText: "Elegí tus ingredientes y armamos otras.",
      goCook: "Elegir ingredientes"
    },
    favorites: {
      emptyTitle: "Todavía no guardaste recetas",
      emptyText: "Tocá el corazón de una receta para encontrarla acá."
    },
    history: {
      clear: "Borrar",
      cleared: "Historial borrado. Tus favoritas siguen guardadas.",
      undo: "Deshacer",
      emptyTitle: "Tu historial está vacío",
      emptyText: "Las ideas que generes van a aparecer acá."
    },
    recipe: {
      ingredients: "Ingredientes",
      steps: "Paso a paso",
      stepsHint: "Tocá cada paso cuando lo termines.",
      pantryNote: "Además: agua, aceite, sal y pimienta.",
      servings: "porciones",
      aiNote: "Receta creada con inteligencia artificial. Fijate que no tenga nada que te haga mal y que las carnes y los huevos queden bien cocidos.",
      back: "Volver",
      addFavorite: "Guardar en favoritas",
      removeFavorite: "Quitar de favoritas",
      minutes: "min",
      difficultyEasy: "Fácil",
      difficultyMedium: "Media",
      missingTitle: "No encontramos esta receta",
      missingText: "Puede que la hayas borrado del historial."
    },
    categories: {
      protein: "Proteínas",
      vegetable: "Verduras",
      carb: "Carbohidratos",
      dairy: "Lácteos",
      legume: "Legumbres",
      fruit: "Frutas",
      condiment: "Condimentos",
      herb: "Hierbas"
    },
    badges: {
      fast: "Rápida",
      balanced: "Equilibrada",
      fresh: "Fresca",
      comfort: "Casera",
      protein: "Proteica",
      sweet: "Dulce",
      veggie: "Con vegetales",
      mealprep: "Rendidora"
    }
  },
  en: {
    tabs: { cook: "Cook", favorites: "Favorites", history: "History" },
    cook: {
      title: "What are we eating today?",
      subtitle: "Pick what you have at home and get ideas.",
      searchPlaceholder: "Search ingredients",
      clearSearch: "Clear search",
      allCategories: "All",
      emptySearchTitle: "We couldn't find that ingredient",
      emptySearchText: "Try another name or browse the full list.",
      showAll: "Show all",
      clearSelection: "Clear",
      remove: "Remove",
      seeIdeas: "See ideas",
      pickOneMore: "Pick 1 more",
      generating: "Thinking up recipes…",
      cancel: "Cancel"
    },
    ideas: {
      title: (count) => (count === 1 ? "One idea for today" : `${count} ideas for today`),
      with: "With",
      offlineNotice: "We couldn't connect, so here are some basic ideas without quantities. Try again in a while.",
      missingTitle: "These ideas are gone",
      missingText: "Pick your ingredients and we'll make new ones.",
      goCook: "Pick ingredients"
    },
    favorites: {
      emptyTitle: "No saved recipes yet",
      emptyText: "Tap the heart on a recipe to find it here."
    },
    history: {
      clear: "Clear",
      cleared: "History cleared. Your favorites are still saved.",
      undo: "Undo",
      emptyTitle: "Your history is empty",
      emptyText: "Ideas you generate will show up here."
    },
    recipe: {
      ingredients: "Ingredients",
      steps: "Steps",
      stepsHint: "Tap each step when you finish it.",
      pantryNote: "Plus: water, oil, salt, and pepper.",
      servings: "servings",
      aiNote: "Recipe created with artificial intelligence. Check that it has nothing you can't eat, and that meat and eggs are cooked through.",
      back: "Back",
      addFavorite: "Save to favorites",
      removeFavorite: "Remove from favorites",
      minutes: "min",
      difficultyEasy: "Easy",
      difficultyMedium: "Medium",
      missingTitle: "We couldn't find this recipe",
      missingText: "You may have cleared it from your history."
    },
    categories: {
      protein: "Protein",
      vegetable: "Vegetables",
      carb: "Carbs",
      dairy: "Dairy",
      legume: "Legumes",
      fruit: "Fruit",
      condiment: "Condiments",
      herb: "Herbs"
    },
    badges: {
      fast: "Fast",
      balanced: "Balanced",
      fresh: "Fresh",
      comfort: "Comfort",
      protein: "Protein",
      sweet: "Sweet",
      veggie: "Veggie",
      mealprep: "Batch-ready"
    }
  }
};
