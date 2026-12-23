export const AI_MODELS = [
  { id: "openai/gpt-4o-mini", name: "GPT-4o mini", provider: "OpenAI", category: "Chat" },
  { id: "openai/gpt-4o", name: "GPT-4o", provider: "OpenAI", category: "Chat" },
  { id: "google/gemini-2.0-flash-001", name: "Gemini Flash", provider: "Google", category: "Chat" },
  { id: "anthropic/claude-3.5-sonnet", name: "Claude Sonnet", provider: "Anthropic", category: "Chat" },
  { id: "deepseek/deepseek-chat", name: "DeepSeek Chat", provider: "DeepSeek", category: "Chat" }
] as const;

export const DEFAULT_MODEL = AI_MODELS[0].id;
export const isAllowedModel = (id: string) =>
  AI_MODELS.some((model) => model.id === id);