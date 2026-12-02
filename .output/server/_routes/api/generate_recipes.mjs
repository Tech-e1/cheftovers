import { createError, defineEventHandler, readBody } from "../../_libs/h3+rou3+srvx.mjs";
// server/routes/api/generate-recipes.post.ts
function extractCompleteObjects(text) {
	const results = [];
	let i = 0;
	while (i < text.length) {
		let start = -1;
		for (let j = i; j < text.length; j++) if (text[j] === "{") {
			start = j;
			break;
		}
		if (start === -1) break;
		let depth = 0;
		let inString = false;
		let escape = false;
		let end = -1;
		for (let j = start; j < text.length; j++) {
			const ch = text[j];
			if (inString) {
				if (escape) escape = false;
				else if (ch === "\\") escape = true;
				else if (ch === "\"") inString = false;
				continue;
			}
			if (ch === "\"") inString = true;
			else if (ch === "{") depth++;
			else if (ch === "}") {
				depth--;
				if (depth === 0) {
					end = j + 1;
					break;
				}
			}
		}
		if (end === -1) break;
		const candidate = text.slice(start, end);
		try {
			const parsed = JSON.parse(candidate);
			if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) results.push(parsed);
		} catch {}
		i = end;
	}
	return results;
}
function extractJsonArray(text) {
	console.error("extractJsonArray input length:", text.length);
	try {
		const parsed = JSON.parse(text);
		console.error("extractJsonArray: direct parse succeeded");
		if (Array.isArray(parsed)) return parsed;
		if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes;
		if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe;
		return [parsed];
	} catch {}
	let codeBlockMatch = text.match(/```(?:json)?\s*\n([\s\S]*?)\s*```/);
	if (codeBlockMatch) {
		console.error("extractJsonArray: found complete markdown code block");
		try {
			const parsed = JSON.parse(codeBlockMatch[1].trim());
			console.error("extractJsonArray: code block parse succeeded");
			if (Array.isArray(parsed)) return parsed;
			if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes;
			if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe;
			return [parsed];
		} catch (e) {
			console.error("extractJsonArray: code block parse failed:", e.message);
			const objects = extractCompleteObjects(codeBlockMatch[1]);
			if (objects.length > 0) {
				console.error("extractJsonArray: extracted", objects.length, "objects from code block");
				return objects;
			}
		}
	}
	codeBlockMatch = text.match(/```(?:json)?\s*\n([\s\S]*)$/);
	if (codeBlockMatch) {
		console.error("extractJsonArray: found incomplete markdown code block (no closing fence)");
		const candidate = codeBlockMatch[1].trim();
		try {
			const parsed = JSON.parse(candidate);
			console.error("extractJsonArray: incomplete code block parse succeeded");
			if (Array.isArray(parsed)) return parsed;
			if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes;
			if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe;
			return [parsed];
		} catch (e) {
			console.error("extractJsonArray: incomplete code block parse failed:", e.message);
			const objects = extractCompleteObjects(candidate);
			if (objects.length > 0) {
				console.error("extractJsonArray: extracted", objects.length, "objects from truncated code block");
				return objects;
			}
		}
	}
	let cleaned = text.replace(/```(?:json)?\s*/g, "").replace(/```\s*$/g, "");
	try {
		const parsed = JSON.parse(cleaned);
		console.error("extractJsonArray: cleaned parse succeeded");
		if (Array.isArray(parsed)) return parsed;
		if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes;
		if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe;
		return [parsed];
	} catch {}
	const objects = extractCompleteObjects(cleaned);
	if (objects.length > 0) {
		console.error("extractJsonArray: extracted", objects.length, "objects from cleaned text");
		return objects;
	}
	startOuter: for (let i = 0; i < cleaned.length; i++) if (cleaned[i] === "[") {
		let depth = 1;
		let inString = false;
		let escape = false;
		for (let j = i + 1; j < cleaned.length; j++) {
			const ch = cleaned[j];
			if (inString) {
				if (escape) escape = false;
				else if (ch === "\\") escape = true;
				else if (ch === "\"") inString = false;
				continue;
			}
			if (ch === "\"") inString = true;
			else if (ch === "[") depth++;
			else if (ch === "]") {
				depth--;
				if (depth === 0) {
					const candidate = cleaned.slice(i, j + 1);
					try {
						const parsed = JSON.parse(candidate);
						if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "object") {
							console.error("extractJsonArray: bracket tracking found recipe array");
							return parsed;
						}
					} catch {}
					continue startOuter;
				}
			}
		}
	}
	startOuter2: for (let i = 0; i < cleaned.length; i++) if (cleaned[i] === "{") {
		let depth = 1;
		let inString = false;
		let escape = false;
		for (let j = i + 1; j < cleaned.length; j++) {
			const ch = cleaned[j];
			if (inString) {
				if (escape) escape = false;
				else if (ch === "\\") escape = true;
				else if (ch === "\"") inString = false;
				continue;
			}
			if (ch === "\"") inString = true;
			else if (ch === "{") depth++;
			else if (ch === "}") {
				depth--;
				if (depth === 0) {
					const candidate = cleaned.slice(i, j + 1);
					try {
						const parsed = JSON.parse(candidate);
						if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes;
						if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe;
						if (typeof parsed === "object" && parsed.title) return [parsed];
					} catch {}
					continue startOuter2;
				}
			}
		}
	}
	console.error("extractJsonArray: all strategies failed");
	return null;
}
var generate_recipes_post_default = defineEventHandler(async (event) => {
	try {
		const { apiKey, baseUrl, model, messages, temperature } = await readBody(event);
		if (!apiKey || !baseUrl || !model) throw createError({
			statusCode: 400,
			message: "Missing required configuration: apiKey, baseUrl, and model are required"
		});
		const isCloudflare = baseUrl.includes("cloudflare.com") || baseUrl.includes("ai/run/");
		let url;
		let requestBody;
		let headers;
		if (isCloudflare) {
			url = `${baseUrl.replace(/\/+$/, "")}/${model}`;
			requestBody = {
				messages,
				max_tokens: 4096,
				temperature: temperature ?? .7
			};
			headers = {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${apiKey}`
			};
		} else {
			url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
			requestBody = {
				model,
				messages,
				temperature
			};
			headers = {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${apiKey}`
			};
		}
		const response = await fetch(url, {
			method: "POST",
			headers,
			body: JSON.stringify(requestBody)
		});
		const responseText = await response.text();
		let data = {};
		try {
			data = JSON.parse(responseText);
		} catch {}
		if (!response.ok) throw createError({
			statusCode: response.status,
			message: data?.error?.message || data?.message || responseText || `AI API request failed with status ${response.status}`
		});
		let content;
		if (isCloudflare) {
			content = data?.result?.response || data?.result || void 0;
			if (!content && data.response) content = data.response;
		} else if (data.choices && data.choices[0]?.message?.content) content = data.choices[0].message.content;
		else if (data.content) content = data.content;
		else if (data.response) content = data.response;
		else {
			console.error("AI API response structure:", JSON.stringify(data).slice(0, 500));
			throw createError({
				statusCode: 500,
				message: "Invalid response format from AI provider"
			});
		}
		if (!content) throw createError({
			statusCode: 500,
			message: "Empty response from AI provider"
		});
		console.error("AI provider raw content:", content.slice(0, 500));
		const recipes = extractJsonArray(content);
		if (!recipes || recipes.length === 0) throw createError({
			statusCode: 500,
			message: "Could not extract valid JSON recipes from AI provider response"
		});
		return recipes.slice(0, 5).map((recipe, index) => {
			if (!recipe.title || !recipe.ingredients || !recipe.instructions) throw createError({
				statusCode: 500,
				message: `Invalid recipe structure in response: ${JSON.stringify(recipe)}. All recipes must have title, ingredients, and instructions.`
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
				category: recipe.category || "General",
				attribution: recipe.attribution || "Chef's creation",
				sourceUrl: recipe.sourceUrl || void 0
			};
		});
	} catch (error) {
		console.error("Error in generate recipes API:", error);
		throw createError({
			statusCode: error.statusCode || 500,
			message: error.message || "Internal server error"
		});
	}
});
export { generate_recipes_post_default as default };
