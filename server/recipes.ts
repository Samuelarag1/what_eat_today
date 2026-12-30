import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

import { ingredients } from "../src/data/ingredients.ts";

const catalog = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
const ingredientIds = ingredients.map((ingredient) => ingredient.id) as [string, ...string[]];

export const IdeasRequest = z.object({
  // Only catalog ids are accepted, so no free text from users ever reaches the model.
  ingredientIds: z
    .array(z.enum(ingredientIds))
    .min(2)
    .max(ingredients.length)
    .transform((ids) => [...new Set(ids)].sort())
    .refine((ids) => ids.length >= 2),
  locale: z.enum(["es", "en"])
});
export type IdeasRequest = z.infer<typeof IdeasRequest>;

// Same schema on every request: a per-request schema would have to be compiled each time.
const Recipe = z.object({
  title: z.string(),
  summary: z.string(),
  servings: z.number().int(),
  durationMinutes: z.number().int(),
  difficulty: z.enum(["easy", "medium"]),
  badge: z.enum(["fast", "balanced", "fresh", "comfort", "protein", "sweet", "veggie", "mealprep"]),
  ingredients: z.array(z.object({ id: z.enum(ingredientIds), quantity: z.string() })),
  steps: z.array(z.string())
});
const Ideas = z.object({ recipes: z.array(Recipe) });
export type Recipe = z.infer<typeof Recipe>;

const systemPrompt = `You write home recipes for a mobile app. The user gives a list of ingredients they have at home, and you return 3 different recipes they can cook today.

Ingredients
- Use only ingredients from the user's list, identified by their id. They do not all have to appear in every recipe: leave out whatever does not go well together.
- The only extras you may assume are water, oil, salt and pepper. Mention them in the steps, not in the ingredients list.
- Give each ingredient a practical quantity for 2 servings, such as "2 unidades" or "200 g". Write only the quantity, without the ingredient's name.
- Every ingredient you list must be used in a step, and every ingredient named in a step must be listed.

Recipes
- Make the 3 recipes clearly different from each other. If the list only allows one or two sensible dishes, return fewer rather than forcing a bad combination.
- Prefer dishes people really cook at home, with an ordinary kitchen.
- Title: the dish's natural name, at most 60 characters. Summary: one sentence that says what it is like to eat.
- Steps: 4 to 7 short steps, each with the heat, time or sign of doneness that a beginner needs. Do not number them.
- durationMinutes is the real total time, including preparation.

Food safety
- Cook poultry, ground meat, fish and eggs through, and say how to tell. Canned or cooked legumes can be used directly; dry ones need soaking and a full boil, so say which one the recipe expects.

Language
- When the language is "es", write in Spanish from Argentina with voseo ("picá", "cociná"), with correct accents, and metric units.
- When the language is "en", write in plain English with metric units.`;

export class NoRecipesError extends Error {}

export function createGenerator(client: Anthropic) {
  return async function generate({ ingredientIds: ids, locale }: IdeasRequest): Promise<Recipe[]> {
    const list = ids.map((id) => `- ${id}: ${catalog.get(id)!.label[locale]}`).join("\n");

    const response = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 8000,
      system: systemPrompt,
      messages: [{ role: "user", content: `Language: ${locale}\nIngredients:\n${list}` }],
      output_config: { effort: "low", format: zodOutputFormat(Ideas) }
    });

    if (response.stop_reason !== "end_turn" || !response.parsed_output) {
      throw new NoRecipesError(`stop_reason: ${response.stop_reason}`);
    }

    // The schema can't express "only what this user picked", so it is checked here.
    const recipes = response.parsed_output.recipes
      .filter(
        (recipe) =>
          recipe.title.trim() &&
          recipe.steps.length > 0 &&
          recipe.ingredients.length > 0 &&
          recipe.durationMinutes > 0 &&
          recipe.servings > 0 &&
          recipe.ingredients.every((ingredient) => ids.includes(ingredient.id))
      )
      .slice(0, 3);

    if (recipes.length === 0) {
      throw new NoRecipesError("no recipe passed validation");
    }

    console.log(
      JSON.stringify({
        event: "generated",
        recipes: recipes.length,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens
      })
    );

    return recipes;
  };
}
