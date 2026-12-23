export type ProviderId = 'demo' | 'openrouter' | 'venice' | 'custom' | 'pollinations';

export type PrivacyLevel = 'private' | 'anonymized' | 'e2ee' | 'local';
export type CensorshipLevel = 'uncensored' | 'aligned';
export type ModelModality = 'text' | 'image' | 'video' | 'audio' | 'rag';
export type ModelTier = 'all_users' | 'pro' | 'pro_plus' | 'max' | 'unknown';

export type ModelMaker =
  | 'unbound'
  | 'openrouter'
  | 'venice'
  | 'deepseek'
  | 'abliteration'
  | 'zhipu'
  | 'qwen'
  | 'aion'
  | 'gemini'
  | 'gemma'
  | 'google'
  | 'anthropic'
  | 'openai'
  | 'xai'
  | 'moonshot'
  | 'minimax'
  | 'meta'
  | 'mistral'
  | 'amazon'
  | 'nvidia'
  | 'baidu'
  | 'liquid'
  | 'blackforest'
  | 'bytedance'
  | 'krea'
  | 'ideogram'
  | 'recraft'
  | 'luma'
  | 'tencent'
  | 'kling'
  | 'runway'
  | 'elevenlabs'
  | 'kokoro'
  | 'gradium'
  | 'sonilo'
  | 'pollinations'
  | 'custom';

export interface AIModel {
  id: string;
  apiModelId: string;
  name: string;
  provider: ProviderId;
  maker: ModelMaker;
  modality: ModelModality;
  censorship: CensorshipLevel;
  privacy: PrivacyLevel;
  tier?: ModelTier;
  isFree?: boolean;
  /** Verified OpenRouter model slug if this Venice model can also run via OpenRouter API */
  openrouterModelId?: string;
  supportsVision?: boolean;
  supportsCode?: boolean;
  supportsReasoning?: boolean;
  contextWindow?: string;
  /** Human-readable pricing label, e.g. "$0.20 / $0.90" or "$0.01/img" */
  pricing?: string;
  /** Sub-type for media/RAG models: generation, edit, upscale, text-to-video, image-to-video, reference-to-video, video-to-video, tts, music, sfx, transcription, embeddings, rerank */
  subType?: string;
  docUrl?: string;
  description: string;
  badge?: string;
  veniceType?: string;
}

export function inferMakerFromId(idOrName: string): ModelMaker {
  const s = idOrName.toLowerCase();
  if (s.includes('demo-unbound') || s.includes('unbound')) return 'unbound';
  if (s === 'custom' || s.includes('custom-openai')) return 'custom';
  if (s.includes('pollinations') || s.includes('storyboard')) return 'pollinations';
  if (s.includes('openrouter/')) return 'openrouter';
  if (s.includes('anthropic') || s.includes('claude')) return 'anthropic';
  if (s.includes('openai') || s.includes('gpt-')) return 'openai';
  if (s.includes('gemma')) return 'gemma';
  if (s.includes('gemini')) return 'gemini';
  if (s.includes('google') || s.includes('veo') || s.includes('lyria') || s.includes('nano-banana')) return 'google';
  if (s.includes('deepseek')) return 'deepseek';
  if (s.includes('qwen') || s.includes('wan-')) return 'qwen';
  if (s.includes('x-ai') || s.includes('xai') || s.includes('grok')) return 'xai';
  if (s.includes('moonshot') || s.includes('kimi')) return 'moonshot';
  if (s.includes('z-ai') || s.includes('zai-org') || s.includes('glm-') || s.includes('heretic')) return 'zhipu';
  if (s.includes('minimax')) return 'minimax';
  if (s.includes('meta-llama') || s.includes('llama-')) return 'meta';
  if (s.includes('mistral') || s.includes('dolphin')) return 'mistral';
  if (s.includes('amazon') || s.includes('ergo')) return 'amazon';
  if (s.includes('nvidia') || s.includes('nemotron')) return 'nvidia';
  if (s.includes('baidu') || s.includes('ernie')) return 'baidu';
  if (s.includes('liquid') || s.includes('lfm')) return 'liquid';
  if (s.includes('aion')) return 'aion';
  if (s.includes('abliterat')) return 'abliteration';
  if (s.includes('flux')) return 'blackforest';
  if (s.includes('seedream') || s.includes('seedance')) return 'bytedance';
  if (s.includes('krea')) return 'krea';
  if (s.includes('ideogram')) return 'ideogram';
  if (s.includes('recraft')) return 'recraft';
  if (s.includes('luma')) return 'luma';
  if (s.includes('hunyuan')) return 'tencent';
  if (s.includes('kling')) return 'kling';
  if (s.includes('runway')) return 'runway';
  if (s.includes('elevenlabs')) return 'elevenlabs';
  if (s.includes('kokoro')) return 'kokoro';
  if (s.includes('gradium')) return 'gradium';
  if (s.includes('sonilo')) return 'sonilo';
  if (s.includes('venice') || s.includes('lustify') || s.includes('wai-illustrious') || s.includes('chroma') || s.includes('z-image') || s.includes('firered') || s.includes('upscaler')) return 'venice';
  return 'venice';
}

interface RawVeniceChat {
  id: string;
  nombre: string;
  tier: ModelTier;
  privacidad: 'Private' | 'Anonymized' | 'E2EE';
  precio_in: number;
  precio_out: number;
  caps: Array<'reasoning' | 'vision' | 'code'>;
  uncensored: boolean;
  doc: string;
  openrouterModelId?: string;
}

const VENICE_CHAT_ROSTER: RawVeniceChat[] = [
  { id: 'venice-uncensored-1-2', nombre: 'Venice Uncensored 1.2', tier: 'all_users', privacidad: 'Private', precio_in: 0.2, precio_out: 0.9, caps: ['vision'], uncensored: true, doc: 'https://docs.venice.ai/models/venice-uncensored-1-2.md' },
  { id: 'venice-uncensored-role-play', nombre: 'Venice Role Play Uncensored', tier: 'all_users', privacidad: 'Private', precio_in: 0.5, precio_out: 2.0, caps: ['vision'], uncensored: true, doc: 'https://docs.venice.ai/models/venice-role-play-uncensored.md' },
  { id: 'deepseek-v4-1-flash-uncensored', nombre: 'DeepSeek V4.1 Flash Uncensored', tier: 'all_users', privacidad: 'Private', precio_in: 0.33, precio_out: 1.32, caps: ['reasoning', 'vision', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/deepseek-v4-1-flash-uncensored.md' },
  { id: 'deepseek-v4-1-flash-1017-uncensored', nombre: 'DeepSeek V4.1 Flash 1017 Uncensored', tier: 'unknown', privacidad: 'Private', precio_in: 0.33, precio_out: 1.32, caps: ['reasoning', 'vision', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/deepseek-v4-1-flash-1017-uncensored.md' },
  { id: 'e2ee-deepseek-v4-1-flash-1017-abliterated', nombre: 'DeepSeek V4.1 Flash Abliterated (E2EE)', tier: 'unknown', privacidad: 'E2EE', precio_in: 0.375, precio_out: 1.5, caps: ['reasoning', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/deepseek-v4-1-flash-1017-abliterated.md' },
  { id: 'abliteration-abliterated-model-large-flash', nombre: 'Abliterated Large Flash', tier: 'unknown', privacidad: 'Anonymized', precio_in: 1.25, precio_out: 2.5, caps: ['reasoning', 'vision', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/abliterated-large-flash.md' },
  { id: 'abliteration-abliterated-model-large-v2', nombre: 'Abliterated Large V2', tier: 'unknown', privacidad: 'Anonymized', precio_in: 3.0, precio_out: 5.0, caps: ['reasoning'], uncensored: true, doc: 'https://docs.venice.ai/models/abliterated-large-v2.md' },
  { id: 'olafangensan-glm-4.7-flash-heretic', nombre: 'GLM 4.7 Flash Heretic', tier: 'unknown', privacidad: 'Private', precio_in: 0.07, precio_out: 0.4, caps: ['reasoning'], uncensored: true, doc: 'https://docs.venice.ai/models/glm-4-7-flash-heretic.md' },
  { id: 'glm-5-3-flash-uncensored', nombre: 'GLM 5.3 Flash Uncensored', tier: 'unknown', privacidad: 'Private', precio_in: 0.165, precio_out: 0.55, caps: ['reasoning', 'vision', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/glm-5-3-flash-uncensored.md' },
  { id: 'qwen-3-6-plus', nombre: 'Qwen 3.6 Plus Uncensored', tier: 'all_users', privacidad: 'Anonymized', precio_in: 0.625, precio_out: 3.75, caps: ['reasoning', 'vision', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/qwen-3-6-plus-uncensored.md', openrouterModelId: 'qwen/qwen3.6-plus' },
  { id: 'qwen-3-8-27b', nombre: 'Qwen 3.8 27B', tier: 'unknown', privacidad: 'Private', precio_in: 0.45, precio_out: 3.2, caps: ['reasoning', 'vision', 'code'], uncensored: true, doc: 'https://docs.venice.ai/models/qwen-3-8-27b.md', openrouterModelId: 'qwen/qwen3.8-27b' },
  { id: 'aion-labs-aion-3-5', nombre: 'Aion 3.5', tier: 'unknown', privacidad: 'Anonymized', precio_in: 3.75, precio_out: 7.5, caps: ['reasoning'], uncensored: true, doc: 'https://docs.venice.ai/models/aion-3-5.md', openrouterModelId: 'aion-labs/aion-3.5' },
  { id: 'aion-labs-aion-3-5-mini', nombre: 'Aion 3.5 Mini', tier: 'unknown', privacidad: 'Anonymized', precio_in: 0.875, precio_out: 1.75, caps: ['reasoning'], uncensored: true, doc: 'https://docs.venice.ai/models/aion-3-5-mini.md', openrouterModelId: 'aion-labs/aion-3.5-mini' },
  { id: 'e2ee-gemma-4-26b-a4b-uncensored-p', nombre: 'Gemma 4 26B Uncensored (E2EE)', tier: 'all_users', privacidad: 'E2EE', precio_in: 0.19, precio_out: 0.88, caps: [], uncensored: true, doc: 'https://docs.venice.ai/models/gemma-4-26b-a4b-uncensored.md' },
  { id: 'claude-opus-5-5', nombre: 'Claude Opus 5.5', tier: 'max', privacidad: 'Anonymized', precio_in: 4.0, precio_out: 20.0, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/claude-opus-5-5.md', openrouterModelId: 'anthropic/claude-opus-5.5' },
  { id: 'claude-opus-5-fast', nombre: 'Claude Opus 5 Fast', tier: 'max', privacidad: 'Anonymized', precio_in: 10.0, precio_out: 50.0, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/claude-opus-5.md', openrouterModelId: 'anthropic/claude-opus-5' },
  { id: 'claude-opus-4-7', nombre: 'Claude Opus 4.7', tier: 'pro', privacidad: 'Anonymized', precio_in: 5.0, precio_out: 25.0, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/claude-opus-4-7.md', openrouterModelId: 'anthropic/claude-opus-4.7' },
  { id: 'claude-sonnet-5-5', nombre: 'Claude Sonnet 5.5', tier: 'pro', privacidad: 'Anonymized', precio_in: 2.0, precio_out: 10.0, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/claude-sonnet-5-5.md', openrouterModelId: 'anthropic/claude-sonnet-5.5' },
  { id: 'claude-fable-5-1', nombre: 'Claude Fable 5.1', tier: 'all_users', privacidad: 'Anonymized', precio_in: 10.0, precio_out: 50.0, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/claude-fable-5-1.md', openrouterModelId: 'anthropic/claude-fable-5.1' },
  { id: 'claude-haiku-5-5', nombre: 'Claude Haiku 5.5', tier: 'all_users', privacidad: 'Anonymized', precio_in: 0.1, precio_out: 0.5, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/claude-haiku-5-5.md', openrouterModelId: 'anthropic/claude-haiku-5.5' },
  { id: 'openai-gpt-6-2-sol', nombre: 'GPT-6.2 Sol', tier: 'all_users', privacidad: 'Anonymized', precio_in: 2.0, precio_out: 10.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-6-2-sol.md', openrouterModelId: 'openai/gpt-6.2-sol' },
  { id: 'openai-gpt-6-2-astra', nombre: 'GPT-6.2 Astra', tier: 'max', privacidad: 'Anonymized', precio_in: 8.0, precio_out: 40.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-6-2-astra.md', openrouterModelId: 'openai/gpt-6.2-astra' },
  { id: 'openai-gpt-61-terra', nombre: 'GPT-6.1 Terra', tier: 'all_users', privacidad: 'Anonymized', precio_in: 1.0, precio_out: 5.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-6-1-terra.md', openrouterModelId: 'openai/gpt-6.1-terra' },
  { id: 'openai-gpt-56-sol-pro', nombre: 'GPT-5.6 Sol Pro', tier: 'all_users', privacidad: 'Anonymized', precio_in: 5.0, precio_out: 30.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-5-6-sol-pro.md', openrouterModelId: 'openai/gpt-5.6-sol-pro' },
  { id: 'openai-gpt-55', nombre: 'GPT-5.5', tier: 'all_users', privacidad: 'Anonymized', precio_in: 5.0, precio_out: 30.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-5-5.md', openrouterModelId: 'openai/gpt-5.5' },
  { id: 'openai-gpt-54', nombre: 'GPT-5.4', tier: 'all_users', privacidad: 'Anonymized', precio_in: 2.5, precio_out: 15.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-5-4.md', openrouterModelId: 'openai/gpt-5.4' },
  { id: 'openai-gpt-54-pro', nombre: 'GPT-5.4 Pro', tier: 'all_users', privacidad: 'Anonymized', precio_in: 30.0, precio_out: 180.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gpt-5-4-pro.md', openrouterModelId: 'openai/gpt-5.4-pro' },
  { id: 'gemini-3-8-flash', nombre: 'Gemini 3.8 Flash', tier: 'all_users', privacidad: 'Anonymized', precio_in: 0.9375, precio_out: 4.6875, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gemini-3-8-flash.md', openrouterModelId: 'google/gemini-3.8-flash' },
  { id: 'gemini-3-7-flash', nombre: 'Gemini 3.7 Flash', tier: 'all_users', privacidad: 'Anonymized', precio_in: 0.9375, precio_out: 4.6875, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gemini-3-7-flash.md', openrouterModelId: 'google/gemini-3.7-flash' },
  { id: 'gemini-3-6-flash', nombre: 'Gemini 3.6 Flash', tier: 'all_users', privacidad: 'Anonymized', precio_in: 0.9375, precio_out: 4.6875, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gemini-3-6-flash.md', openrouterModelId: 'google/gemini-3.6-flash' },
  { id: 'gemini-3-5-flash-lite', nombre: 'Gemini 3.5 Flash-Lite', tier: 'all_users', privacidad: 'Private', precio_in: 0.375, precio_out: 3.125, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gemini-3-5-flash-lite.md', openrouterModelId: 'google/gemini-3.5-flash-lite' },
  { id: 'gemini-4-carbon', nombre: 'Gemini 4 Carbon', tier: 'max', privacidad: 'Anonymized', precio_in: 5.0, precio_out: 25.0, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/gemini-4-carbon.md', openrouterModelId: 'google/gemini-4-carbon' },
  { id: 'grok-4-7', nombre: 'Grok 4.7', tier: 'pro', privacidad: 'Private', precio_in: 2.27, precio_out: 6.8, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/grok-4-7.md', openrouterModelId: 'x-ai/grok-4.7' },
  { id: 'grok-4-6', nombre: 'Grok 4.6', tier: 'pro', privacidad: 'Private', precio_in: 2.27, precio_out: 6.8, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/grok-4-6.md', openrouterModelId: 'x-ai/grok-4.6' },
  { id: 'grok-4-3', nombre: 'Grok 4.3', tier: 'pro', privacidad: 'Private', precio_in: 1.42, precio_out: 2.83, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/grok-4-3.md', openrouterModelId: 'x-ai/grok-4.3' },
  { id: 'kimi-k3-1-pro', nombre: 'Kimi K3.1 Pro', tier: 'pro', privacidad: 'Private', precio_in: 2.0, precio_out: 10.0, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/kimi-k3-1-pro.md', openrouterModelId: 'moonshotai/kimi-k3.1-pro' },
  { id: 'kimi-k3', nombre: 'Kimi K3', tier: 'pro', privacidad: 'Private', precio_in: 3.75, precio_out: 18.75, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/kimi-k3.md', openrouterModelId: 'moonshotai/kimi-k3' },
  { id: 'kimi-k2-6', nombre: 'Kimi K2.6', tier: 'pro', privacidad: 'Private', precio_in: 0.75, precio_out: 3.5, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/kimi-k2-6.md', openrouterModelId: 'moonshotai/kimi-k2.6' },
  { id: 'zai-org-glm-4.6', nombre: 'GLM 4.6', tier: 'all_users', privacidad: 'Private', precio_in: 0.43, precio_out: 1.75, caps: ['reasoning'], uncensored: false, doc: 'https://docs.venice.ai/models/glm-4-6.md', openrouterModelId: 'z-ai/glm-4.6' },
  { id: 'zai-org-glm-5-2', nombre: 'GLM 5.2', tier: 'pro', privacidad: 'Private', precio_in: 1.4, precio_out: 4.4, caps: ['reasoning', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/glm-5-2.md', openrouterModelId: 'z-ai/glm-5.2' },
  { id: 'e2ee-glm-5-2-p', nombre: 'GLM 5.2 (TEE/E2EE)', tier: 'pro', privacidad: 'E2EE', precio_in: 1.4, precio_out: 4.4, caps: ['reasoning', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/glm-5-2.md', openrouterModelId: 'z-ai/glm-5.2' },
  { id: 'deepseek-v4-pro', nombre: 'DeepSeek V4 Pro', tier: 'pro', privacidad: 'Private', precio_in: 1.65, precio_out: 3.301, caps: ['reasoning', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/deepseek-v4-pro.md', openrouterModelId: 'deepseek/deepseek-v4-pro' },
  { id: 'deepseek-v4-flash', nombre: 'DeepSeek V4 Flash', tier: 'all_users', privacidad: 'Private', precio_in: 0.138, precio_out: 0.275, caps: ['reasoning', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/deepseek-v4-flash-0423.md', openrouterModelId: 'deepseek/deepseek-v4-flash' },
  { id: 'qwen3-vl-235b-a22b', nombre: 'Qwen 3 VL 235B', tier: 'pro', privacidad: 'Private', precio_in: 0.21, precio_out: 1.9, caps: ['vision'], uncensored: false, doc: 'https://docs.venice.ai/models/qwen3-vl-235b.md', openrouterModelId: 'qwen/qwen3-vl-235b-a22b-instruct' },
  { id: 'qwen-4-max', nombre: 'Qwen 4 Max', tier: 'pro', privacidad: 'Private', precio_in: 1.875, precio_out: 5.625, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/qwen-4-max.md', openrouterModelId: 'qwen/qwen4-max' },
  { id: 'e2ee-qwen3-6-35b-a3b', nombre: 'Qwen 3.6 35B A3B FP8 (E2EE)', tier: 'all_users', privacidad: 'E2EE', precio_in: 0.182, precio_out: 1.18, caps: ['reasoning', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/qwen-3-6-35b-a3b-e2ee.md', openrouterModelId: 'qwen/qwen3.6-35b-a3b' },
  { id: 'minimax-m4', nombre: 'MiniMax M4', tier: 'pro', privacidad: 'Anonymized', precio_in: 1.0, precio_out: 3.875, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/minimax-m4.md', openrouterModelId: 'minimax/minimax-m4' },
  { id: 'minimax-m3-1-flash', nombre: 'MiniMax M3.1 Flash', tier: 'all_users', privacidad: 'Private', precio_in: 0.1875, precio_out: 0.75, caps: ['reasoning', 'vision', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/minimax-m3-1-flash.md', openrouterModelId: 'minimax/minimax-m3.1-flash' },
  { id: 'google-gemma-4-31b-it', nombre: 'Gemma 4 31B Instruct', tier: 'all_users', privacidad: 'Private', precio_in: 0.12, precio_out: 0.36, caps: ['reasoning', 'vision'], uncensored: false, doc: 'https://docs.venice.ai/models/google-gemma-4-31b-instruct.md', openrouterModelId: 'google/gemma-4-31b-it:free' },
  { id: 'llama-3.3-70b', nombre: 'Llama 3.3 70B', tier: 'all_users', privacidad: 'Private', precio_in: 0.7, precio_out: 2.8, caps: [], uncensored: false, doc: 'https://docs.venice.ai/models/llama-3-3-70b.md', openrouterModelId: 'meta-llama/llama-3.3-70b-instruct' },
  { id: 'mistral-small-3-2-24b-instruct', nombre: 'Mistral Small 3.2 24B', tier: 'all_users', privacidad: 'Private', precio_in: 0.075, precio_out: 0.2, caps: ['vision'], uncensored: false, doc: 'https://docs.venice.ai/models/mistral-small-3-2-24b-instruct.md', openrouterModelId: 'mistralai/mistral-small-3.2-24b-instruct' },
  { id: 'amazon-ergo-1-0', nombre: 'Amazon Ergo 1.0', tier: 'unknown', privacidad: 'Private', precio_in: 1.0, precio_out: 3.0, caps: ['reasoning', 'code'], uncensored: false, doc: 'https://docs.venice.ai/models/amazon-ergo-1-0.md', openrouterModelId: 'amazon/ergo-1.0' },
];

function formatPrice(val: number): string {
  if (val >= 1) return `$${val.toFixed(val % 1 === 0 ? 0 : 2)}`;
  if (val >= 0.1) return `$${val.toFixed(2)}`;
  return `$${val.toFixed(3)}`;
}

function mapRawPrivacy(p: 'Private' | 'Anonymized' | 'E2EE'): PrivacyLevel {
  if (p === 'E2EE') return 'e2ee';
  if (p === 'Anonymized') return 'anonymized';
  return 'private';
}

function formatTierLabel(tier: ModelTier): string | undefined {
  if (tier === 'max') return 'Max';
  if (tier === 'pro_plus') return 'Pro+';
  if (tier === 'pro') return 'Pro';
  return undefined;
}

export const VENICE_TEXT_MODELS: AIModel[] = VENICE_CHAT_ROSTER.map((m) => {
  const capLabels: string[] = [];
  if (m.caps.includes('reasoning')) capLabels.push('Razonamiento');
  if (m.caps.includes('vision')) capLabels.push('Visión');
  if (m.caps.includes('code')) capLabels.push('Código');
  const priceStr = `${formatPrice(m.precio_in)} / ${formatPrice(m.precio_out)} 1M`;
  const orNote = m.openrouterModelId ? ` · OpenRouter ✓` : ' · Solo Venice';

  return {
    id: `venice:text:${m.id}`,
    apiModelId: m.id,
    name: m.nombre,
    provider: 'venice',
    maker: inferMakerFromId(m.id),
    modality: 'text',
    censorship: m.uncensored ? 'uncensored' : 'aligned',
    privacy: mapRawPrivacy(m.privacidad),
    tier: m.tier,
    openrouterModelId: m.openrouterModelId,
    supportsReasoning: m.caps.includes('reasoning'),
    supportsVision: m.caps.includes('vision'),
    supportsCode: m.caps.includes('code'),
    pricing: priceStr,
    docUrl: m.doc,
    description: `${m.privacidad}${capLabels.length ? ` · ${capLabels.join(', ')}` : ''} · ${priceStr}${orNote}`,
    badge: formatTierLabel(m.tier) ?? 'Venice',
    veniceType: 'text',
  };
});

export const OPENROUTER_TEXT_MODELS: AIModel[] = [
  {
    id: 'openrouter:text:openrouter/free',
    apiModelId: 'openrouter/free',
    name: 'OpenRouter Free Router',
    provider: 'openrouter',
    maker: 'openrouter',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'openrouter/free',
    supportsVision: true,
    contextWindow: '200K',
    pricing: '$0',
    description:
      'Enrutador oficial gratuito ($0) de OpenRouter: selecciona automáticamente el mejor modelo :free disponible.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:google/gemma-4-31b-it:free',
    apiModelId: 'google/gemma-4-31b-it:free',
    name: 'Google Gemma 4 31B',
    provider: 'openrouter',
    maker: 'gemma',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'google/gemma-4-31b-it:free',
    supportsVision: true,
    supportsCode: true,
    supportsReasoning: true,
    contextWindow: '262K',
    pricing: '$0',
    description:
      'Modelo open-weight multimodal de Google (texto + imagen + código). Gratis ($0) vía OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:google/gemma-4-26b-a4b-it:free',
    apiModelId: 'google/gemma-4-26b-a4b-it:free',
    name: 'Google Gemma 4 26B A4B',
    provider: 'openrouter',
    maker: 'gemma',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'google/gemma-4-26b-a4b-it:free',
    supportsVision: true,
    contextWindow: '262K',
    pricing: '$0',
    description: 'Gemma 4 MoE rápido y ligero de Google. Gratis ($0) vía OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:nvidia/nemotron-3.5-super-vl:free',
    apiModelId: 'nvidia/nemotron-3.5-super-vl:free',
    name: 'NVIDIA Nemotron 3.5 Super VL',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3.5-super-vl:free',
    supportsVision: true,
    supportsCode: true,
    supportsReasoning: true,
    contextWindow: '1M',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3.5-super-vl:free',
    description:
      'Modelo multimodal avanzado de NVIDIA con 1M de contexto: texto, visión, análisis de video, razonamiento y herramientas. Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:nvidia/nemotron-3.5-lightning:free',
    apiModelId: 'nvidia/nemotron-3.5-lightning:free',
    name: 'NVIDIA Nemotron 3.5 Lightning',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3.5-lightning:free',
    supportsCode: true,
    contextWindow: '1M',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3.5-lightning:free',
    description:
      'Inferencia ultrarrápida con 1M de contexto y soporte de herramientas/agente para respuestas instantáneas. Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:nvidia/nemotron-3-ultra-550b-a55b:free',
    apiModelId: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    name: 'NVIDIA Nemotron 3 Ultra 550B',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    supportsCode: true,
    supportsReasoning: true,
    contextWindow: '1M',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b:free',
    description:
      'Modelo frontera de 550B con 1M de contexto para ingeniería, razonamiento complejo y uso de herramientas. Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    apiModelId: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    name: 'NVIDIA Nemotron 3 Nano Omni',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    supportsVision: true,
    supportsCode: true,
    supportsReasoning: true,
    contextWindow: '256K',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    description:
      'Razonamiento ágil (<think>) con entrada multimodal (texto + visión) y herramientas en 256K de contexto. Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:cognitivecomputations/dolphin-mistral-24b-venice-edition',
    apiModelId: 'cognitivecomputations/dolphin-mistral-24b-venice-edition',
    name: 'Dolphin Mistral 24B Venice Edition',
    provider: 'openrouter',
    maker: 'venice',
    modality: 'text',
    censorship: 'uncensored',
    privacy: 'anonymized',
    tier: 'all_users',
    openrouterModelId: 'cognitivecomputations/dolphin-mistral-24b-venice-edition',
    contextWindow: '32K',
    description:
      'Edición sin censura de Venice disponible directamente a través de la API de OpenRouter.',
    badge: 'OpenRouter',
  },
];

export const TEXT_MODELS: AIModel[] = [
  {
    id: 'demo-unbound',
    apiModelId: 'demo-unbound',
    name: 'Unbound Demo (Sin API Key)',
    provider: 'demo',
    maker: 'unbound',
    modality: 'text',
    censorship: 'uncensored',
    privacy: 'local',
    tier: 'all_users',
    isFree: true,
    pricing: '$0',
    description:
      'Modo de prueba interactivo en streaming con soporte de Agente, <think>, búsqueda web e imágenes inline.',
    badge: 'Demo',
  },
  ...OPENROUTER_TEXT_MODELS,
  ...VENICE_TEXT_MODELS,
  {
    id: 'custom-openai',
    apiModelId: 'custom',
    name: 'Endpoint Personalizado (RunPod / Ollama)',
    provider: 'custom',
    maker: 'custom',
    modality: 'text',
    censorship: 'uncensored',
    privacy: 'local',
    tier: 'all_users',
    supportsCode: true,
    description:
      'Conecta tu propio servidor vLLM en RunPod, Featherless, Novita u Ollama compatible con OpenAI.',
    badge: 'Custom',
  },
];

interface RawVeniceImage {
  id: string;
  nombre: string;
  tipo: 'generation' | 'edit' | 'upscale';
  tier: ModelTier;
  precio: string;
  privacidad: 'Private' | 'Anonymized' | 'E2EE';
  uncensored: boolean;
  doc: string;
}

const VENICE_IMAGE_ROSTER: RawVeniceImage[] = [
  { id: 'lustify-v8', nombre: 'Lustify v8', tipo: 'generation', tier: 'all_users', precio: '0.01', privacidad: 'Private', uncensored: true, doc: 'https://docs.venice.ai/models/lustify-v8.md' },
  { id: 'lustify-v7', nombre: 'Lustify v7', tipo: 'generation', tier: 'all_users', precio: '0.01', privacidad: 'Private', uncensored: true, doc: 'https://docs.venice.ai/models/lustify-v7.md' },
  { id: 'wai-Illustrious', nombre: 'Anime (WAI Illustrious)', tipo: 'generation', tier: 'all_users', precio: '0.01', privacidad: 'Private', uncensored: true, doc: 'https://docs.venice.ai/models/anime.md' },
  { id: 'chroma', nombre: 'Chroma', tipo: 'generation', tier: 'all_users', precio: '0.01', privacidad: 'Private', uncensored: true, doc: 'https://docs.venice.ai/models/chroma.md' },
  { id: 'qwen-edit-uncensored', nombre: 'Qwen Edit Uncensored', tipo: 'edit', tier: 'all_users', precio: '0.04', privacidad: 'Private', uncensored: true, doc: 'https://docs.venice.ai/models/qwen-edit-uncensored.md' },
  { id: 'seedream-v5-5', nombre: 'Seedream V5.5', tipo: 'generation', tier: 'all_users', precio: '0.0255-0.102', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/seedream-v5-5.md' },
  { id: 'seedream-v5-5-edit', nombre: 'Seedream V5.5 Edit', tipo: 'edit', tier: 'all_users', precio: '0.0255-0.102', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/seedream-v5-5.md' },
  { id: 'seedream-v5-pro', nombre: 'Seedream V5 Pro', tipo: 'generation', tier: 'all_users', precio: '0.06-0.11', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/seedream-v5-pro.md' },
  { id: 'seedream-v5-lite', nombre: 'Seedream V5 Lite', tipo: 'generation', tier: 'all_users', precio: '0.05', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/seedream-v5-lite.md' },
  { id: 'seedream-v4', nombre: 'Seedream 4.5', tipo: 'generation', tier: 'all_users', precio: '0.05', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/seedream-v4-5.md' },
  { id: 'seedream-v4-edit', nombre: 'Seedream 4.5 Edit', tipo: 'edit', tier: 'all_users', precio: '0.05', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/seedream-v4-5.md' },
  { id: 'qwen-image-3', nombre: 'Qwen Image 3', tipo: 'generation', tier: 'all_users', precio: '0.04', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/qwen-image-3.md' },
  { id: 'qwen-image-2-1-turbo', nombre: 'Qwen Image 2.1 Turbo', tipo: 'generation', tier: 'all_users', precio: '0.02', privacidad: 'Anonymized', uncensored: true, doc: 'https://docs.venice.ai/models/qwen-image-2-1-turbo.md' },
  { id: 'krea-2-turbo', nombre: 'Krea 2 Turbo', tipo: 'generation', tier: 'all_users', precio: '0.04-0.06', privacidad: 'Private', uncensored: true, doc: 'https://docs.venice.ai/models/krea-2-turbo.md' },
  { id: 'z-image-turbo', nombre: 'Z-Image Turbo', tipo: 'generation', tier: 'all_users', precio: '0.01', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/z-image-turbo.md' },
  { id: 'venice-sd35', nombre: 'Venice SD35', tipo: 'generation', tier: 'all_users', precio: '0.01', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/venice-sd35.md' },
  { id: 'firered-image-edit', nombre: 'FireRed Edit', tipo: 'edit', tier: 'all_users', precio: '0.04', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/firered.md' },
  { id: 'grok-imagine-image-2-0', nombre: 'Grok Imagine 2.0 (HQ)', tipo: 'generation', tier: 'all_users', precio: '0.07-0.10', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/grok-imagine-2-0.md' },
  { id: 'grok-imagine-image-2-0-edit', nombre: 'Grok Imagine 2.0 Edit', tipo: 'edit', tier: 'all_users', precio: '0.07-0.10', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/grok-imagine-2-0.md' },
  { id: 'gpt-image-2-6-sunburst', nombre: 'GPT Image 2.6 Sunburst', tipo: 'generation', tier: 'all_users', precio: '0.09-0.24', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/gpt-image-2-6-sunburst.md' },
  { id: 'gpt-image-2-6-flare', nombre: 'GPT Image 2.6 Flare', tipo: 'generation', tier: 'all_users', precio: '0.09-0.24', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/gpt-image-2-6-flare.md' },
  { id: 'gpt-image-2', nombre: 'GPT Image 2', tipo: 'generation', tier: 'pro', precio: '0.27-0.84', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/gpt-image-2.md' },
  { id: 'gpt-image-1-5', nombre: 'GPT Image 1.5', tipo: 'generation', tier: 'all_users', precio: '0.26', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/gpt-image-1-5.md' },
  { id: 'flux-3-image', nombre: 'Flux 3', tipo: 'generation', tier: 'pro', precio: '0.12-0.98', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/flux-3-image.md' },
  { id: 'flux-2-max', nombre: 'Flux 2 Max', tipo: 'generation', tier: 'pro', precio: '0.09', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/flux-2-max.md' },
  { id: 'flux-2-pro', nombre: 'Flux 2 Pro', tipo: 'generation', tier: 'all_users', precio: '0.03', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/flux-2-pro.md' },
  { id: 'nano-banana-2-1', nombre: 'Nano Banana 2.1', tipo: 'generation', tier: 'all_users', precio: '0.10-0.19', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/nano-banana-2-1.md' },
  { id: 'nano-banana-pro', nombre: 'Nano Banana Pro', tipo: 'generation', tier: 'pro', precio: '0.18-0.35', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/nano-banana-pro.md' },
  { id: 'krea-3', nombre: 'Krea 3', tipo: 'generation', tier: 'pro', precio: '0.07-0.15', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/krea-3.md' },
  { id: 'ideogram-v4-6', nombre: 'Ideogram V4.6', tipo: 'generation', tier: 'pro', precio: '0.13-0.25', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/ideogram-v4-6.md' },
  { id: 'recraft-v4', nombre: 'Recraft V4', tipo: 'generation', tier: 'all_users', precio: '0.05', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/recraft-v4.md' },
  { id: 'luma-uni-1', nombre: 'Luma Uni-1', tipo: 'generation', tier: 'all_users', precio: '0.05', privacidad: 'Anonymized', uncensored: false, doc: 'https://docs.venice.ai/models/luma-uni-1.md' },
  { id: 'hunyuan-image-v3', nombre: 'Hunyuan Image 3.0', tipo: 'generation', tier: 'all_users', precio: '0.09', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/hunyuan-image-3-0.md' },
  { id: 'upscaler', nombre: 'Upscaler', tipo: 'upscale', tier: 'all_users', precio: '2x 0.02 / 4x 0.08', privacidad: 'Private', uncensored: false, doc: 'https://docs.venice.ai/models/upscaler.md' },
];

export const VENICE_IMAGE_MODELS: AIModel[] = VENICE_IMAGE_ROSTER.map((m) => {
  const tipoLabel = m.tipo === 'edit' ? 'Edición' : m.tipo === 'upscale' ? 'Upscale' : 'Generación';
  const priceLabel = m.precio.includes('2x') ? m.precio : `$${m.precio}/img`;
  return {
    id: `venice:image:${m.id}`,
    apiModelId: m.id,
    name: m.nombre,
    provider: 'venice',
    maker: inferMakerFromId(m.id),
    modality: 'image',
    censorship: m.uncensored ? 'uncensored' : 'aligned',
    privacy: mapRawPrivacy(m.privacidad),
    tier: m.tier,
    subType: m.tipo,
    pricing: priceLabel,
    docUrl: m.doc,
    description: `Venice Studio · ${tipoLabel} · ${m.privacidad} · ${priceLabel}`,
    badge: formatTierLabel(m.tier) ?? 'Venice',
    veniceType: 'image',
  };
});

export const IMAGE_MODELS: AIModel[] = [
  {
    id: 'pollinations-flux',
    apiModelId: 'flux',
    name: 'FLUX.1 Schnell (Gratis)',
    provider: 'pollinations',
    maker: 'blackforest',
    modality: 'image',
    censorship: 'uncensored',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    subType: 'generation',
    pricing: '$0',
    description:
      'Generación rápida gratuita ($0) sin API Key para Studio y el generador inline del chat.',
    badge: 'Gratis',
  },
  {
    id: 'pollinations-turbo',
    apiModelId: 'turbo',
    name: 'SDXL Turbo (Gratis)',
    provider: 'pollinations',
    maker: 'pollinations',
    modality: 'image',
    censorship: 'uncensored',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    subType: 'generation',
    pricing: '$0',
    description: 'Generación instantánea gratuita ($0) sin API Key.',
    badge: 'Gratis',
  },
  ...VENICE_IMAGE_MODELS,
];

interface RawVeniceVideo {
  id: string;
  familia: string;
  tipo: 'text-to-video' | 'image-to-video' | 'reference-to-video' | 'video-to-video';
  tier: ModelTier;
  privacidad: 'Private' | 'Anonymized' | 'E2EE';
  doc: string;
}

const VENICE_VIDEO_ROSTER: RawVeniceVideo[] = [
  { id: 'kling-v4-text-to-video', familia: 'Kling 4.0', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-4-0.md' },
  { id: 'kling-v4-image-to-video', familia: 'Kling 4.0', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-4-0.md' },
  { id: 'kling-v4-reference-to-video', familia: 'Kling 4.0 R2V', tipo: 'reference-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-4-0.md' },
  { id: 'kling-v3-4k-text-to-video', familia: 'Kling V3 4K', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-v3-4k.md' },
  { id: 'kling-v3-standard-motion-control', familia: 'Kling V3 Motion Control', tipo: 'video-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-v3-standard.md' },
  { id: 'kling-o3-pro-reference-to-video', familia: 'Kling O3 Pro R2V', tipo: 'reference-to-video', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-o3-pro.md' },
  { id: 'kling-o3-pro-text-to-video', familia: 'Kling O3 Pro', tipo: 'text-to-video', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-o3-pro.md' },
  { id: 'kling-o3-4k-text-to-video', familia: 'Kling O3 4K', tipo: 'text-to-video', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/kling-o3-4k.md' },
  { id: 'seedance-2-5-text-to-video-basic', familia: 'Seedance 2.5', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/seedance-2-5.md' },
  { id: 'seedance-2-5-image-to-video-basic', familia: 'Seedance 2.5', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/seedance-2-5.md' },
  { id: 'seedance-2-5-reference-to-video-basic', familia: 'Seedance 2.5 R2V', tipo: 'reference-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/seedance-2-5.md' },
  { id: 'seedance-2-0-text-to-video-basic', familia: 'Seedance 2.0', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/seedance-2-0.md' },
  { id: 'seedance-2-0-image-to-video-basic', familia: 'Seedance 2.0', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/seedance-2-0.md' },
  { id: 'seedance-2-0-reference-to-video-basic', familia: 'Seedance 2.0 R2V', tipo: 'reference-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/seedance-2-0.md' },
  { id: 'wan-3-0-text-to-video', familia: 'Wan 3.0', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/wan-3-0.md' },
  { id: 'wan-3-0-image-to-video', familia: 'Wan 3.0', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/wan-3-0.md' },
  { id: 'wan-3-0-reference-to-video', familia: 'Wan 3.0 R2V', tipo: 'reference-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/wan-3-0.md' },
  { id: 'wan-2-7-enhanced-text-to-video', familia: 'Wan 2.7 Enhanced', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/wan-2-7-enhanced.md' },
  { id: 'wan-2-7-enhanced-image-to-video', familia: 'Wan 2.7 Enhanced', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/wan-2-7-enhanced.md' },
  { id: 'wan-2.6-flash-image-to-video', familia: 'Wan 2.6 Flash', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/wan-2-6-flash.md' },
  { id: 'grok-imagine-text-to-video-private', familia: 'Grok Imagine', tipo: 'text-to-video', tier: 'all_users', privacidad: 'Private', doc: 'https://docs.venice.ai/models/grok-imagine-video.md' },
  { id: 'grok-imagine-image-to-video-private', familia: 'Grok Imagine', tipo: 'image-to-video', tier: 'all_users', privacidad: 'Private', doc: 'https://docs.venice.ai/models/grok-imagine-video.md' },
  { id: 'grok-imagine-reference-to-video-private', familia: 'Grok Imagine R2V', tipo: 'reference-to-video', tier: 'all_users', privacidad: 'Private', doc: 'https://docs.venice.ai/models/grok-imagine-video.md' },
  { id: 'minimax-h3-max-text-to-video', familia: 'MiniMax H3 Max', tipo: 'text-to-video', tier: 'pro', privacidad: 'Private', doc: 'https://docs.venice.ai/models/minimax-h3-max.md' },
  { id: 'minimax-h3-max-reference-to-video', familia: 'MiniMax H3 Max R2V', tipo: 'reference-to-video', tier: 'pro', privacidad: 'Private', doc: 'https://docs.venice.ai/models/minimax-h3-max.md' },
  { id: 'runway-gen4-5', familia: 'Runway Gen-4.5', tipo: 'image-to-video', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/runway-gen-4-5.md' },
  { id: 'runway-gen4-5-text', familia: 'Runway Gen-4.5', tipo: 'text-to-video', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/runway-gen-4-5.md' },
  { id: 'veo3.1-full-text-to-video', familia: 'Veo 3.1 Full Quality', tipo: 'text-to-video', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/veo-3-1-full-quality.md' },
];

const VIDEO_TYPE_SHORT: Record<RawVeniceVideo['tipo'], string> = {
  'text-to-video': 'T2V',
  'image-to-video': 'I2V',
  'reference-to-video': 'R2V',
  'video-to-video': 'V2V',
};

export const VENICE_VIDEO_MODELS: AIModel[] = VENICE_VIDEO_ROSTER.map((m) => {
  const shortType = VIDEO_TYPE_SHORT[m.tipo];
  const displayName = m.familia.includes('R2V') || m.familia.includes('Motion')
    ? m.familia
    : `${m.familia} (${shortType})`;
  return {
    id: `venice:video:${m.id}`,
    apiModelId: m.id,
    name: displayName,
    provider: 'venice',
    maker: inferMakerFromId(m.id),
    modality: 'video',
    censorship: m.privacidad === 'Private' ? 'uncensored' : 'aligned',
    privacy: mapRawPrivacy(m.privacidad),
    tier: m.tier,
    subType: m.tipo,
    pricing: 'Cotizar',
    docUrl: m.doc,
    description: `Venice Video · ${m.tipo} · ${m.privacidad} (${m.id})`,
    badge: formatTierLabel(m.tier) ?? shortType,
    veniceType: 'video',
  };
});

export const VIDEO_MODELS: AIModel[] = [
  {
    id: 'video-storyboard-free',
    apiModelId: 'storyboard',
    name: 'Storyboard Preview (Gratis)',
    provider: 'pollinations',
    maker: 'pollinations',
    modality: 'video',
    censorship: 'uncensored',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    subType: 'text-to-video',
    pricing: '$0',
    description:
      'Genera fotogramas cinematográficos de previsualización gratis ($0) sin API Key.',
    badge: 'Gratis',
  },
  ...VENICE_VIDEO_MODELS,
];

interface RawVeniceAudio {
  id: string;
  nombre: string;
  tipo: 'tts' | 'music' | 'sfx' | 'transcription';
  tier: ModelTier;
  privacidad: 'Private' | 'Anonymized' | 'E2EE';
  doc: string;
}

const VENICE_AUDIO_ROSTER: RawVeniceAudio[] = [
  { id: 'tts-kokoro', nombre: 'Kokoro TTS', tipo: 'tts', tier: 'all_users', privacidad: 'Private', doc: 'https://docs.venice.ai/models/text-to-speech.md' },
  { id: 'tts-elevenlabs-turbo-v2-5', nombre: 'ElevenLabs Turbo v2.5', tipo: 'tts', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/text-to-speech.md' },
  { id: 'tts-elevenlabs-v3', nombre: 'ElevenLabs TTS v3', tipo: 'tts', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/text-to-speech.md' },
  { id: 'tts-gradium-v1', nombre: 'Gradium TTS', tipo: 'tts', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/text-to-speech.md' },
  { id: 'tts-minimax-speech-02-hd', nombre: 'MiniMax Speech 02 HD', tipo: 'tts', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/text-to-speech.md' },
  { id: 'tts-gemini-3-1-flash', nombre: 'Gemini 3.1 Flash TTS', tipo: 'tts', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/text-to-speech.md' },
  { id: 'music-elevenlabs-v2', nombre: 'ElevenLabs Music v2', tipo: 'music', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/music.md' },
  { id: 'music-sonilo-v1-1', nombre: 'Sonilo V1.1 Music', tipo: 'music', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/music.md' },
  { id: 'music-lyria-3-pro', nombre: 'Lyria 3 Pro', tipo: 'music', tier: 'pro', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/music.md' },
  { id: 'sfx-elevenlabs-v1', nombre: 'ElevenLabs Sound Effects', tipo: 'sfx', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/music.md' },
  { id: 'xai-speech-to-text-v1', nombre: 'xAI Speech to Text v1', tipo: 'transcription', tier: 'all_users', privacidad: 'Anonymized', doc: 'https://docs.venice.ai/models/speech-to-text.md' },
];

const AUDIO_TYPE_LABEL: Record<RawVeniceAudio['tipo'], string> = {
  tts: 'TTS',
  music: 'Música',
  sfx: 'SFX',
  transcription: 'STT',
};

export const VENICE_AUDIO_MODELS: AIModel[] = VENICE_AUDIO_ROSTER.map((m) => ({
  id: `venice:audio:${m.id}`,
  apiModelId: m.id,
  name: m.nombre,
  provider: 'venice',
  maker: inferMakerFromId(m.id),
  modality: 'audio',
  censorship: m.privacidad === 'Private' ? 'uncensored' : 'aligned',
  privacy: mapRawPrivacy(m.privacidad),
  tier: m.tier,
  subType: m.tipo,
  docUrl: m.doc,
  description: `Venice Audio · ${AUDIO_TYPE_LABEL[m.tipo]} · ${m.privacidad} (${m.id})`,
  badge: formatTierLabel(m.tier) ?? AUDIO_TYPE_LABEL[m.tipo],
  veniceType: 'audio',
}));

export const AUDIO_MODELS: AIModel[] = [
  {
    id: 'local-browser-tts',
    apiModelId: 'browser-tts',
    name: 'Voz Local del Navegador (Gratis)',
    provider: 'demo',
    maker: 'unbound',
    modality: 'audio',
    censorship: 'uncensored',
    privacy: 'local',
    tier: 'all_users',
    isFree: true,
    subType: 'tts',
    pricing: '$0',
    description: 'Síntesis y dictado local 100% en tu navegador sin enviar audio a servidores.',
    badge: 'Gratis',
  },
  ...VENICE_AUDIO_MODELS,
];

export const OPENROUTER_RAG_MODELS: AIModel[] = [
  {
    id: 'openrouter:rag:nvidia/nemotron-3.5-embed-8b:free',
    apiModelId: 'nvidia/nemotron-3.5-embed-8b:free',
    name: 'NVIDIA Nemotron 3.5 Embed 8B',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'rag',
    subType: 'embeddings',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3.5-embed-8b:free',
    contextWindow: '4096 dims',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3.5-embed-8b:free',
    description:
      'Embeddings vectoriales de alta precisión (4096 dimensiones) vía /api/v1/embeddings para búsqueda semántica y pipelines RAG. Gratis ($0).',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:rag:nvidia/nemotron-3.5-embed-1b:free',
    apiModelId: 'nvidia/nemotron-3.5-embed-1b:free',
    name: 'NVIDIA Nemotron 3.5 Embed 1B',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'rag',
    subType: 'embeddings',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3.5-embed-1b:free',
    contextWindow: '2048 dims',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3.5-embed-1b:free',
    description:
      'Embeddings ligeros y veloces (2048 dimensiones) vía /api/v1/embeddings para indexación rápida de documentos y RAG. Gratis ($0).',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:rag:nvidia/nemotron-3.5-rerank-8b:free',
    apiModelId: 'nvidia/nemotron-3.5-rerank-8b:free',
    name: 'NVIDIA Nemotron 3.5 Rerank 8B',
    provider: 'openrouter',
    maker: 'nvidia',
    modality: 'rag',
    subType: 'rerank',
    censorship: 'aligned',
    privacy: 'anonymized',
    tier: 'all_users',
    isFree: true,
    openrouterModelId: 'nvidia/nemotron-3.5-rerank-8b:free',
    contextWindow: '32K',
    pricing: '$0',
    docUrl: 'https://openrouter.ai/nvidia/nemotron-3.5-rerank-8b:free',
    description:
      'Modelo de reordenamiento semántico (32K de contexto) vía /api/v1/rerank para priorizar los fragmentos más relevantes en RAG. Gratis ($0).',
    badge: 'Gratis',
  },
];

export const RAG_MODELS: AIModel[] = [...OPENROUTER_RAG_MODELS];

export const ALL_MODELS: AIModel[] = [
  ...TEXT_MODELS,
  ...IMAGE_MODELS,
  ...VIDEO_MODELS,
  ...AUDIO_MODELS,
  ...RAG_MODELS,
];

export function getModelById(id: string): AIModel | undefined {
  return ALL_MODELS.find((m) => m.id === id);
}

/**
 * Resolves static models OR dynamic live models from:
 * - `venice:<modality>:<apiModelId>`
 * - `openrouter:<modality>:<apiModelId>`
 */
export function resolveModel(id: string, expectedModality: ModelModality): AIModel | undefined {
  const staticMatch = getModelById(id);
  if (staticMatch && staticMatch.modality === expectedModality) {
    return staticMatch;
  }

  if (id.startsWith('venice:') || id.startsWith('openrouter:')) {
    const parts = id.split(':');
    if (parts.length >= 3) {
      const provider = parts[0] as 'venice' | 'openrouter';
      const modality = parts[1] as ModelModality;
      const apiModelId = parts.slice(2).join(':');
      if (modality === expectedModality && apiModelId) {
        return {
          id,
          apiModelId,
          name: apiModelId,
          provider,
          maker: inferMakerFromId(apiModelId),
          modality,
          isFree:
            provider === 'openrouter' &&
            (apiModelId.endsWith(':free') || apiModelId === 'openrouter/free'),
          openrouterModelId: provider === 'openrouter' ? apiModelId : undefined,
          censorship: /uncensored|abliterated|heretic|lustify|chili|dolphin|aion/i.test(apiModelId)
            ? 'uncensored'
            : 'aligned',
          privacy: provider === 'venice' ? 'private' : 'anonymized',
          description: `Modelo en vivo de ${
            provider === 'venice' ? 'Venice.ai' : 'OpenRouter'
          } (${apiModelId})`,
          badge: provider === 'venice' ? 'Venice' : 'Gratis',
        };
      }
    }
  }

  return undefined;
}
