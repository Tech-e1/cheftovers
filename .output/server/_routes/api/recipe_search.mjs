import { createError, defineEventHandler, readBody } from "../../_libs/h3+rou3+srvx.mjs";
// server/routes/api/recipe-search.post.ts
var recipe_search_post_default = defineEventHandler(async (event) => {
	try {
		const { ingredients, excludedRecipes = [], providerConfig } = await readBody(event);
		if (!ingredients || !Array.isArray(ingredients)) throw createError({
			statusCode: 400,
			message: "Ingredients array is required"
		});
		if (!providerConfig || !providerConfig.apiKey) throw createError({
			statusCode: 400,
			message: "Provider configuration with API key is required"
		});
		const { name, apiKey, baseUrl, model } = providerConfig;
		if (!name || !apiKey || !baseUrl || !model) throw createError({
			statusCode: 400,
			message: "Provider configuration must include name, apiKey, baseUrl, and model"
		});
		const recipeCategories = [
			"Mediterranean",
			"Asian Fusion",
			"Mexican",
			"Italian",
			"Indian",
			"American Comfort",
			"French",
			"Japanese",
			"Thai",
			"Middle Eastern",
			"Vegetarian",
			"Vegan",
			"Gluten-Free",
			"Dairy-Free",
			"Quick Meals",
			"Slow Cooker",
			"One-Pot",
			"Baking",
			"Desserts",
			"Breakfast"
		];
		const selectedCategories = [];
		for (let i = 0; i < 5; i++) {
			const randomIndex = Math.floor(Math.random() * recipeCategories.length);
			selectedCategories.push(recipeCategories[randomIndex]);
		}
		const excludedNote = excludedRecipes.length > 0 ? `IMPORTANT: Do NOT include recipes with these titles: ${excludedRecipes.join(", ")}.` : "Select completely different recipes that haven't been suggested before.";
		const promptMessages = [{
			role: "system",
			content: `You are a professional chef and culinary expert with extensive knowledge of global cuisines.
Your task is to find 5 REAL, HUMAN-CREATED recipes from established chefs, cookbooks, or reputable culinary sources
that can be made using the provided ingredients.

IMPORTANT GUIDELINES:
1. ONLY SUGGEST REAL RECIPES: Only suggest recipes that have been created by human chefs and published in cookbooks,
   culinary magazines, or reputable food websites.
2. VERBATIM RECIPES: Provide the recipes exactly as they appear in their original sources - no creative tweaks or modifications.
3. PROPER ATTRIBUTION: Always provide the exact source of each recipe (chef name, cookbook title, website, etc.)
4. SOURCE URL: If available, include a URL to the original recipe source
5. VARIETY: Select recipes from different culinary traditions
6. INGREDIENT FLEXIBILITY: Not every ingredient needs to be used in every recipe, but use as many as possible
7. ACCURACY: Ensure the recipes are accurately represented and maintain their original essence

Each recipe should include:
- The original recipe title
- A list of ingredients (use the provided ingredients plus basic pantry staples like salt, pepper, oil, etc.)
- Clear, step-by-step instructions (as they appear in the original source)
- Estimated preparation time
- Number of servings
- Difficulty level (easy, medium, or hard)
- Category (one of: ${selectedCategories.join(", ")})
- Attribution (chef name, cookbook title, or website name)
- Source URL (if available)

Respond with a valid JSON array of recipe objects, each with these properties:
"title", "ingredients", "instructions", "prepTime", "servings", "difficulty", "category", "attribution", "sourceUrl"`
		}, {
			role: "user",
			content: `Find 5 REAL recipes from established human chefs or culinary sources that can be made using these ingredients:
${ingredients.map((item) => `${item.name} (${item.quantity})`).join(", ")}

${excludedNote}

Focus on these culinary styles for variety: ${selectedCategories.join(", ")}.

Remember:
- ONLY suggest real recipes from established chefs or culinary sources
- Provide the recipes verbatim as they appear in their original sources
- Provide proper attribution for each recipe
- Include source URLs when available
- Use the ingredients flexibly - not all need to be used in every recipe
- Ensure each recipe is unique and from a different source if possible`
		}];
		const response = await fetch(`${baseUrl}/chat/completions`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model,
				messages: promptMessages,
				temperature: .3,
				max_tokens: 4096,
				response_format: { type: "json_object" }
			})
		});
		if (!response.ok) {
			const errorData = await response.json();
			throw createError({
				statusCode: response.status,
				message: errorData.message || `API request failed with status ${response.status}`
			});
		}
		const data = await response.json();
		if (!data.choices || !data.choices[0]?.message?.content) throw createError({
			statusCode: 500,
			message: "Invalid response format from AI provider"
		});
		let recipes;
		try {
			const content = data.choices[0].message.content;
			const parsed = JSON.parse(content);
			if (Array.isArray(parsed)) recipes = parsed;
			else if (parsed.recipes && Array.isArray(parsed.recipes)) recipes = parsed.recipes;
			else if (parsed.recipe && Array.isArray(parsed.recipe)) recipes = parsed.recipe;
			else recipes = [parsed];
		} catch (parseError) {
			const jsonMatch = data.choices[0].message.content.match(/\{[\s\S]*\}/);
			if (jsonMatch) {
				const parsed = JSON.parse(jsonMatch[0]);
				if (Array.isArray(parsed)) recipes = parsed;
				else recipes = [parsed];
			} else throw createError({
				statusCode: 500,
				message: "Could not extract valid JSON from AI provider response"
			});
		}
		if (!Array.isArray(recipes) || recipes.length === 0) throw createError({
			statusCode: 500,
			message: "No valid recipes received from AI provider"
		});
		return recipes.slice(0, 5).map((recipe, index) => {
			if (!recipe.title || !recipe.ingredients || !recipe.instructions || !recipe.attribution) throw createError({
				statusCode: 500,
				message: `Invalid recipe structure in response: ${JSON.stringify(recipe)}. All recipes must have title, ingredients, instructions, and attribution.`
			});
			return {
				id: `generated-${Date.now()}-${index}`,
				title: recipe.title,
				ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
				instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
				prepTime: recipe.prepTime || `${Math.floor(Math.random() * 30) + 15} mins`,
				servings: recipe.servings || Math.floor(Math.random() * 4) + 2,
				difficulty: recipe.difficulty || [
					"easy",
					"medium",
					"hard"
				][Math.floor(Math.random() * 3)],
				category: recipe.category || selectedCategories[Math.floor(Math.random() * selectedCategories.length)],
				attribution: recipe.attribution,
				sourceUrl: recipe.sourceUrl || void 0
			};
		});
	} catch (error) {
		console.error("Error in recipe search API:", error);
		throw createError({
			statusCode: error.statusCode || 500,
			message: error.message || "Internal server error"
		});
	}
});
export { recipe_search_post_default as default };
