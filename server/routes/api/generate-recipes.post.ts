import { defineEventHandler, readBody, createError } from 'h3'

function extractCompleteObjects(text: string): any[] {
  const results: any[] = []
  let i = 0
  while (i < text.length) {
    // Find the next opening brace
    let start = -1
    for (let j = i; j < text.length; j++) {
      if (text[j] === '{') {
        start = j
        break
      }
    }
    if (start === -1) break

    // Track brace depth to find matching closing brace
    let depth = 0
    let inString = false
    let escape = false
    let end = -1
    for (let j = start; j < text.length; j++) {
      const ch = text[j]
      if (inString) {
        if (escape) escape = false
        else if (ch === '\\') escape = true
        else if (ch === '"') inString = false
        continue
      }
      if (ch === '"') {
        inString = true
      } else if (ch === '{') {
        depth++
      } else if (ch === '}') {
        depth--
        if (depth === 0) {
          end = j + 1
          break
        }
      }
    }

    if (end === -1) break // incomplete object, stop

    const candidate = text.slice(start, end)
    try {
      const parsed = JSON.parse(candidate)
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        results.push(parsed)
      }
    } catch {}

    i = end
  }
  return results
}

function extractJsonArray(text: string): any[] | null {
  console.error('extractJsonArray input length:', text.length)

  // 1. Try direct parse
  try {
    const parsed = JSON.parse(text)
    console.error('extractJsonArray: direct parse succeeded')
    if (Array.isArray(parsed)) return parsed
    if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes
    if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe
    return [parsed]
  } catch {}

  // 2. Extract content from markdown code blocks
  // Try complete code block first: ```json ... ```
  let codeBlockMatch = text.match(/```(?:json)?\s*\n([\s\S]*?)\s*```/)
  if (codeBlockMatch) {
    console.error('extractJsonArray: found complete markdown code block')
    try {
      const parsed = JSON.parse(codeBlockMatch[1].trim())
      console.error('extractJsonArray: code block parse succeeded')
      if (Array.isArray(parsed)) return parsed
      if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes
      if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe
      return [parsed]
    } catch (e) {
      console.error('extractJsonArray: code block parse failed:', e.message)
      // Try extracting complete objects from the code block content
      const objects = extractCompleteObjects(codeBlockMatch[1])
      if (objects.length > 0) {
        console.error('extractJsonArray: extracted', objects.length, 'objects from code block')
        return objects
      }
    }
  }

  // 3. Try incomplete code block: ```json ... to end of string (no closing ```)
  codeBlockMatch = text.match(/```(?:json)?\s*\n([\s\S]*)$/)
  if (codeBlockMatch) {
    console.error('extractJsonArray: found incomplete markdown code block (no closing fence)')
    const candidate = codeBlockMatch[1].trim()
    try {
      const parsed = JSON.parse(candidate)
      console.error('extractJsonArray: incomplete code block parse succeeded')
      if (Array.isArray(parsed)) return parsed
      if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes
      if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe
      return [parsed]
    } catch (e) {
      console.error('extractJsonArray: incomplete code block parse failed:', e.message)
      // Extract complete objects from the truncated content
      const objects = extractCompleteObjects(candidate)
      if (objects.length > 0) {
        console.error('extractJsonArray: extracted', objects.length, 'objects from truncated code block')
        return objects
      }
    }
  }

  // 4. Strip markdown markers and try again
  let cleaned = text.replace(/```(?:json)?\s*/g, '').replace(/```\s*$/g, '')

  try {
    const parsed = JSON.parse(cleaned)
    console.error('extractJsonArray: cleaned parse succeeded')
    if (Array.isArray(parsed)) return parsed
    if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes
    if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe
    return [parsed]
  } catch {}

  // 5. Try extracting complete objects from cleaned text
  const objects = extractCompleteObjects(cleaned)
  if (objects.length > 0) {
    console.error('extractJsonArray: extracted', objects.length, 'objects from cleaned text')
    return objects
  }

  // 6. Bracket-depth tracking for outermost [ ... ], validate it's objects not strings
  startOuter: for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === '[') {
      let depth = 1
      let inString = false
      let escape = false
      for (let j = i + 1; j < cleaned.length; j++) {
        const ch = cleaned[j]
        if (inString) {
          if (escape) escape = false
          else if (ch === '\\') escape = true
          else if (ch === '"') inString = false
          continue
        }
        if (ch === '"') {
          inString = true
        } else if (ch === '[') {
          depth++
        } else if (ch === ']') {
          depth--
          if (depth === 0) {
            const candidate = cleaned.slice(i, j + 1)
            try {
              const parsed = JSON.parse(candidate)
              if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
                console.error('extractJsonArray: bracket tracking found recipe array')
                return parsed
              }
            } catch {}
            continue startOuter
          }
        }
      }
    }
  }

  // 7. Brace-depth tracking for { ... }, validate it's a recipe object
  startOuter2: for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === '{') {
      let depth = 1
      let inString = false
      let escape = false
      for (let j = i + 1; j < cleaned.length; j++) {
        const ch = cleaned[j]
        if (inString) {
          if (escape) escape = false
          else if (ch === '\\') escape = true
          else if (ch === '"') inString = false
          continue
        }
        if (ch === '"') {
          inString = true
        } else if (ch === '{') {
          depth++
        } else if (ch === '}') {
          depth--
          if (depth === 0) {
            const candidate = cleaned.slice(i, j + 1)
            try {
              const parsed = JSON.parse(candidate)
              if (parsed.recipes && Array.isArray(parsed.recipes)) return parsed.recipes
              if (parsed.recipe && Array.isArray(parsed.recipe)) return parsed.recipe
              if (typeof parsed === 'object' && parsed.title) return [parsed]
            } catch {}
            continue startOuter2
          }
        }
      }
    }
  }

  console.error('extractJsonArray: all strategies failed')
  return null
}

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody<any>(event)
    const { apiKey, baseUrl, model, messages, temperature } = body

    if (!apiKey || !baseUrl || !model) {
      throw createError({
        statusCode: 400,
        message: 'Missing required configuration: apiKey, baseUrl, and model are required'
      })
    }

    // Detect Cloudflare Workers AI API
    const isCloudflare = baseUrl.includes('cloudflare.com') || baseUrl.includes('ai/run/')

    let url: string
    let requestBody: any
    let headers: Record<string, string>

    if (isCloudflare) {
      url = `${baseUrl.replace(/\/+$/, '')}/${model}`
      requestBody = {
        messages,
        max_tokens: 4096,
        temperature: temperature ?? 0.7
      }
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    } else {
      url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`
      requestBody = { model, messages, temperature }
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    })

    const responseText = await response.text()
    let data: any = {}
    try {
      data = JSON.parse(responseText)
    } catch {}

    if (!response.ok) {
      throw createError({
        statusCode: response.status,
        message: data?.error?.message || data?.message || responseText || `AI API request failed with status ${response.status}`
      })
    }

    // Extract content from different provider response formats
    let content: string | undefined

    if (isCloudflare) {
      content = data?.result?.response || data?.result || undefined
      if (!content && data.response) content = data.response
    } else if (data.choices && data.choices[0]?.message?.content) {
      content = data.choices[0].message.content
    } else if (data.content) {
      content = data.content
    } else if (data.response) {
      content = data.response
    } else {
      console.error('AI API response structure:', JSON.stringify(data).slice(0, 500))
      throw createError({
        statusCode: 500,
        message: 'Invalid response format from AI provider'
      })
    }

    if (!content) {
      throw createError({
        statusCode: 500,
        message: 'Empty response from AI provider'
      })
    }

    console.error('AI provider raw content:', content.slice(0, 500))

    // Extract JSON array from content using multiple strategies
    const recipes = extractJsonArray(content)

    if (!recipes || recipes.length === 0) {
      throw createError({
        statusCode: 500,
        message: 'Could not extract valid JSON recipes from AI provider response'
      })
    }

    const formattedRecipes = recipes.slice(0, 5).map((recipe: any, index: number) => {
      if (!recipe.title || !recipe.ingredients || !recipe.instructions) {
        throw createError({
          statusCode: 500,
          message: `Invalid recipe structure in response: ${JSON.stringify(recipe)}. All recipes must have title, ingredients, and instructions.`
        })
      }

      return {
        id: `generated-${Date.now()}-${index}`,
        title: recipe.title,
        ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
        instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
        prepTime: recipe.prepTime || `${Math.floor(Math.random() * 30) + 15} mins`,
        servings: recipe.servings || Math.floor(Math.random() * 4) + 2,
        difficulty: recipe.difficulty || ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)] as 'easy' | 'medium' | 'hard',
        category: recipe.category || 'General',
        attribution: recipe.attribution || "Chef's creation",
        sourceUrl: recipe.sourceUrl || undefined
      }
    })

    return formattedRecipes
  } catch (error: any) {
    console.error('Error in generate recipes API:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Internal server error'
    })
  }
})