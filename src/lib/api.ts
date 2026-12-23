import { resolveModel } from '@/shared/models';
import { fetchPollinationsImage } from './pollinations';
import { clampNumber, sanitizeUpstreamError } from './security';
import { cleanGeneratedTitle, generateInstantSmartTitle } from './utils/chat-title';
import type {
  AppSettings,
  InlineGeneratedImage,
  MessageAttachment,
  SearchSource,
  ToolStepRecord,
} from './db';

export interface ResolvedModelInfo {
  id: string;
  name: string;
  apiModelId: string;
  provider: string;
}

export interface StreamChatOptions {
  modelId: string;
  modelName?: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
    attachments?: MessageAttachment[];
  }>;
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  frequencyPenalty?: number;
  maxHistoryMessages?: number;
  allowAgentScrape?: boolean;
  allowAgentImageGen?: boolean;
  webSearch?: boolean;
  agentMode?: boolean;
  settings: AppSettings;
  onToken: (token: string) => void;
  onReasoning?: (chunk: string) => void;
  onSources?: (sources: SearchSource[]) => void;
  onToolStep?: (step: ToolStepRecord) => void;
  onGeneratedImage?: (img: InlineGeneratedImage) => void;
  onModelInfo?: (info: ResolvedModelInfo) => void;
  signal?: AbortSignal;
}

const MAX_TEXT_ATTACHMENT_CHARS = 24_000;

function detectImageIntent(text: string): boolean {
  return /\b(genera|crea|dibuja|haz|diseña|renderiza|generate|draw|create)\b.{0,35}\b(imagen|foto|ilustración|retrato|logo|wallpaper|dibujo|arte|image|picture|photo|illustration)\b/i.test(
    text
  );
}

function detectSearchIntent(text: string): boolean {
  return /\b(busca|buscar|noticias|actualidad|hoy|2025|2026|precio|últimas|reciente|quién ganó|search|latest|news|weather)\b/i.test(
    text
  );
}

function getAppReferer(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://unboundai.app';
}

function normalizeCustomBaseUrl(rawBase: string): string | null {
  const trimmed = rawBase.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return trimmed;
  } catch {
    return null;
  }
}

async function performClientWebSearch(query: string, limit = 5): Promise<SearchSource[]> {
  const cleanQuery = query.trim().slice(0, 200);
  if (!cleanQuery) return [];

  try {
    const wikiUrl = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      cleanQuery
    )}&srlimit=${limit}&utf8=&format=json&origin=*`;
    const res = await fetch(wikiUrl, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        search?: Array<{ title: string; snippet: string; pageid: number }>;
      };
    };
    const items = data.query?.search ?? [];
    return items.slice(0, limit).map((item) => ({
      title: item.title,
      url: `https://es.wikipedia.org/?curid=${item.pageid}`,
      snippet: item.snippet.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').trim(),
    }));
  } catch {
    return [];
  }
}

function buildPollinationsDirectUrl(opts: {
  prompt: string;
  model: string;
  width: number;
  height: number;
  seed: number;
  safeMode?: boolean;
  enhance?: boolean;
}): string {
  const encodedPrompt = encodeURIComponent(opts.prompt.slice(0, 1500));
  const params = new URLSearchParams({
    width: String(opts.width),
    height: String(opts.height),
    seed: String(opts.seed),
    nologo: 'true',
    safe: opts.safeMode ? 'true' : 'false',
    model: opts.model || 'flux',
  });
  if (opts.enhance) params.set('enhance', 'true');
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?${params.toString()}`;
}

async function generateInlineImageClient(
  prompt: string,
  veniceKey?: string
): Promise<InlineGeneratedImage | null> {
  const safePrompt = prompt.slice(0, 1500);
  const seed = Math.floor(Math.random() * 1_000_000_000);

  if (veniceKey) {
    try {
      const res = await fetch('https://api.venice.ai/api/v1/image/generate', {
        method: 'POST',
        signal: AbortSignal.timeout(25_000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${veniceKey}`,
        },
        body: JSON.stringify({
          model: 'lustify-v8',
          prompt: safePrompt,
          width: 1024,
          height: 1024,
          steps: 24,
          seed,
          safe_mode: false,
          hide_watermark: true,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { images?: string[] };
        const b64 = data.images?.[0];
        if (b64 && typeof b64 === 'string') {
          return {
            dataUrl: b64.startsWith('data:image/') ? b64 : `data:image/png;base64,${b64}`,
            prompt: safePrompt,
            seed,
          };
        }
      }
    } catch {
      // fall back to free generator
    }
  }

  const result = await fetchPollinationsImage({
    prompt: safePrompt,
    model: 'flux',
    width: 1024,
    height: 1024,
    seed,
    safeMode: false,
    timeoutMs: 20_000,
  });

  if (result.ok) {
    return {
      dataUrl: result.imageDataUrl,
      prompt: safePrompt,
      seed,
    };
  }

  // Fallback to direct image URL if browser CORS blocked fetch
  return {
    dataUrl: buildPollinationsDirectUrl({
      prompt: safePrompt,
      model: 'flux',
      width: 1024,
      height: 1024,
      seed,
      safeMode: false,
    }),
    prompt: safePrompt,
    seed,
  };
}

function buildUpstreamMessages(
  messages: StreamChatOptions['messages'],
  searchResults: SearchSource[],
  agentMode: boolean,
  generatedImageCreated: boolean,
  modelIdentity: { displayName: string; apiModelId: string; provider: string }
): Array<{ role: string; content: unknown }> {
  const formatted: Array<{ role: string; content: unknown }> = [];

  const systemParts: string[] = [
    `[Identidad activa en UnboundAI: Estás respondiendo como el modelo "${modelIdentity.displayName}" (ID: ${modelIdentity.apiModelId}) vía ${modelIdentity.provider}. Si el usuario te pregunta qué modelo eres o qué modelo está seleccionado, indícalo con exactitud.]`,
  ];

  if (agentMode) {
    systemParts.push(
      'Actúas en Modo Agente de UnboundAI.',
      'Si el usuario pide diagramas, arquitectura o flujos, incluye un bloque ```mermaid válido.',
      'Si el usuario pide una interfaz visual pequeña o componente interactivo, puedes incluir un bloque ```html autocontenido para vista previa.'
    );
    if (generatedImageCreated) {
      systemParts.push(
        'Ya generaste y adjuntaste la imagen solicitada arriba en esta respuesta; descríbela brevemente y ofrece ajustes si el usuario quiere otra variación.'
      );
    }
  }

  formatted.push({
    role: 'system',
    content: systemParts.join(' '),
  });

  if (searchResults.length > 0) {
    const contextBlock = searchResults
      .map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\nResumen: ${r.snippet}`)
      .join('\n\n');
    formatted.push({
      role: 'system',
      content: `Resultados de búsqueda web en tiempo real (cita las fuentes relevantes como [1], [2], etc.):\n\n${contextBlock}`,
    });
  }

  for (const msg of messages) {
    const atts = msg.attachments ?? [];
    if (atts.length === 0) {
      formatted.push({ role: msg.role, content: msg.content });
      continue;
    }

    const textAttachments = atts.filter((a) => a.type === 'text' && a.textContent);
    const imageAttachments = atts.filter((a) => a.type === 'image' && a.dataUrl);

    let combinedText = msg.content;
    if (textAttachments.length > 0) {
      const filesBlock = textAttachments
        .map(
          (f) =>
            `\n\n--- Archivo adjunto: ${f.name} ---\n${f.textContent?.slice(0, MAX_TEXT_ATTACHMENT_CHARS)}\n--- Fin de ${f.name} ---`
        )
        .join('');
      combinedText = `${combinedText}${filesBlock}`;
    }

    if (imageAttachments.length > 0) {
      const parts: Array<Record<string, unknown>> = [
        { type: 'text', text: combinedText || 'Analiza esta imagen.' },
        ...imageAttachments.map((img) => ({
          type: 'image_url',
          image_url: { url: img.dataUrl },
        })),
      ];
      formatted.push({ role: msg.role, content: parts });
    } else {
      formatted.push({ role: msg.role, content: combinedText });
    }
  }

  return formatted;
}

export async function streamChatCompletion({
  modelId,
  modelName,
  messages,
  temperature: rawTemp,
  topP: rawTopP,
  maxTokens: rawMaxTokens,
  frequencyPenalty: rawFreqPenalty,
  maxHistoryMessages: rawMaxHistory,
  allowAgentImageGen,
  webSearch,
  agentMode: rawAgentMode,
  settings,
  onToken,
  onReasoning,
  onSources,
  onToolStep,
  onGeneratedImage,
  onModelInfo,
  signal,
}: StreamChatOptions): Promise<void> {
  const model = resolveModel(modelId, 'text');
  if (!model) {
    throw new Error('Modelo de texto no encontrado.');
  }

  const maxHistoryMessages = Math.round(clampNumber(rawMaxHistory, 2, 80, 30));
  const leadingSystem = messages[0]?.role === 'system' ? [messages[0]] : [];
  const restMessages = leadingSystem.length > 0 ? messages.slice(1) : messages;
  const windowedMessages =
    messages.length <= maxHistoryMessages
      ? messages
      : [...leadingSystem, ...restMessages.slice(-Math.max(1, maxHistoryMessages - leadingSystem.length))];

  const temperature = clampNumber(rawTemp, 0, 2, 0.7);
  const topP = rawTopP !== undefined ? clampNumber(rawTopP, 0.05, 1, 0.95) : undefined;
  const maxTokens =
    rawMaxTokens !== undefined ? Math.round(clampNumber(rawMaxTokens, 128, 16384, 4096)) : undefined;
  const frequencyPenalty =
    rawFreqPenalty !== undefined ? clampNumber(rawFreqPenalty, 0, 2, 0) : undefined;

  const agentMode = Boolean(rawAgentMode);
  const allowImageGen = allowAgentImageGen !== false;

  const lastUserMessage = [...windowedMessages].reverse().find((m) => m.role === 'user');
  const userText = lastUserMessage?.content?.trim() ?? '';

  const shouldSearch = Boolean(webSearch) || (agentMode && detectSearchIntent(userText));
  const shouldGenerateImage = agentMode && allowImageGen && detectImageIntent(userText);

  // Resolve provider & credentials directly from user's local BYOK settings
  let upstreamUrl = '';
  let apiKey = '';
  let apiModelId = model.apiModelId;
  let effectiveProvider = model.provider;
  const extraHeaders: Record<string, string> = {};

  const openrouterKey = settings.openrouterKey?.trim() || '';
  const veniceKey = settings.veniceKey?.trim() || '';

  if (model.provider === 'openrouter') {
    upstreamUrl = 'https://openrouter.ai/api/v1/chat/completions';
    apiKey = openrouterKey;
    extraHeaders['HTTP-Referer'] = getAppReferer();
    extraHeaders['X-Title'] = 'UnboundAI';
  } else if (model.provider === 'venice') {
    if (veniceKey) {
      upstreamUrl = 'https://api.venice.ai/api/v1/chat/completions';
      apiKey = veniceKey;
    } else if (openrouterKey && model.openrouterModelId) {
      upstreamUrl = 'https://openrouter.ai/api/v1/chat/completions';
      apiKey = openrouterKey;
      apiModelId = model.openrouterModelId;
      effectiveProvider = 'openrouter';
      extraHeaders['HTTP-Referer'] = getAppReferer();
      extraHeaders['X-Title'] = 'UnboundAI';
    } else {
      upstreamUrl = 'https://api.venice.ai/api/v1/chat/completions';
      apiKey = '';
    }
  } else if (model.provider === 'custom') {
    const cleanBase = normalizeCustomBaseUrl(settings.customBaseUrl || '');
    if (!cleanBase) {
      throw new Error(
        'Configura una URL base válida para tu endpoint personalizado en Ajustes (⚙️) (ej. https://api.ejemplo.com/v1 o http://localhost:11434/v1).'
      );
    }
    upstreamUrl = `${cleanBase}/chat/completions`;
    apiKey = settings.customApiKey?.trim() || '';
    apiModelId = settings.customModelName?.trim().slice(0, 120) || 'default';
  }

  if (model.provider !== 'demo' && !apiKey && model.provider !== 'custom') {
    const isVeniceOnly = model.provider === 'venice' && !model.openrouterModelId;
    const errorMsg = isVeniceOnly
      ? `El modelo "${model.name}" es exclusivo de Venice.ai (sin equivalente en OpenRouter). Agrega tu Venice API Key en Ajustes (⚙️) o elige un modelo compatible con OpenRouter / Gratis ($0).`
      : model.provider === 'venice' && model.openrouterModelId
        ? `Falta una API Key de Venice.ai o de OpenRouter para ejecutar "${model.name}". Agrégala en Ajustes (⚙️) o usa "Unbound Demo".`
        : `Falta la API Key de ${model.provider.toUpperCase()}. Agrégala en Ajustes (⚙️) o cambia al modelo "Unbound Demo".`;
    throw new Error(errorMsg);
  }

  const displayName = (modelName?.trim() || model.name).slice(0, 120);

  onModelInfo?.({
    id: model.id,
    name: displayName,
    apiModelId,
    provider: effectiveProvider,
  });

  let searchResults: SearchSource[] = [];
  let inlineImage: InlineGeneratedImage | null = null;
  const tasks: Promise<void>[] = [];

  if (shouldSearch && userText) {
    const stepId = 'tool-search';
    onToolStep?.({
      id: stepId,
      tool: 'web_search',
      label: 'Buscando referencias públicas...',
      status: 'running',
    });
    tasks.push(
      performClientWebSearch(userText, 5).then((res) => {
        searchResults = res;
        if (res.length > 0) onSources?.(res);
        onToolStep?.({
          id: stepId,
          tool: 'web_search',
          label: `Búsqueda completada (${res.length} fuentes)`,
          status: 'done',
        });
      })
    );
  }

  if (shouldGenerateImage && userText) {
    const stepId = 'tool-image';
    onToolStep?.({
      id: stepId,
      tool: 'generate_image',
      label: 'Generando imagen inline...',
      status: 'running',
    });
    tasks.push(
      generateInlineImageClient(userText, veniceKey).then((img) => {
        inlineImage = img;
        if (img) onGeneratedImage?.(img);
        onToolStep?.({
          id: stepId,
          tool: 'generate_image',
          label: img ? 'Imagen generada' : 'No se pudo generar la imagen',
          status: img ? 'done' : 'error',
        });
      })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }

  if (signal?.aborted) return;

  // Demo Mode response (100% client-side)
  if (model.provider === 'demo') {
    const thinkBlock = `<think>Analizando petición en ${
      agentMode ? 'Modo Agente' : 'Modo Chat'
    }. Límites activos: temp=${temperature.toFixed(2)}, max_tokens=${
      maxTokens ?? 'auto'
    }, contexto=${maxHistoryMessages} msgs. Herramientas: búsqueda=${
      searchResults.length
    }, imagen=${inlineImage ? 'sí' : 'no'}.</think>\n`;

    const searchSection =
      searchResults.length > 0
        ? `\n\n#### 🌐 Fuentes encontradas (${searchResults.length}):\n` +
          searchResults.map((r, i) => `${i + 1}. **[${r.title}](${r.url})** — ${r.snippet}`).join('\n')
        : '';

    const demoReply = [
      thinkBlock,
      `### UnboundAI ${agentMode ? 'Agente ⚡' : 'Chat'} — **${displayName}**\n\n`,
      `> Modelo activo: \`${apiModelId}\` (proveedor: **${model.provider}**)\n\n`,
      inlineImage
        ? `Generé la imagen solicitada directamente en el chat usando el motor gratuito.\n\n`
        : `Recibí tu mensaje: *"${userText.slice(0, 140)}${userText.length > 140 ? '...' : ''}"*`,
      searchSection,
      `\n\n---\nPara activar inferencia real con modelos open-weight o sin censura, pega tu clave gratuita de **OpenRouter** o tu clave de **Venice.ai** en **Ajustes (⚙️)** y elige un modelo real en el selector.`,
    ].join('');

    const tokens = demoReply.match(/.{1,10}/gs) ?? [demoReply];
    for (const token of tokens) {
      if (signal?.aborted) return;
      onToken(token);
      await new Promise((r) => setTimeout(r, 10));
    }
    return;
  }

  // Real direct client-to-provider LLM Streaming (BYOK, zero backend)
  const upstreamMessages = buildUpstreamMessages(
    windowedMessages,
    searchResults,
    agentMode,
    Boolean(inlineImage),
    { displayName, apiModelId, provider: effectiveProvider }
  );

  const upstreamPayload: Record<string, unknown> = {
    model: apiModelId,
    messages: upstreamMessages,
    temperature,
    stream: true,
    ...(topP !== undefined ? { top_p: topP } : {}),
    ...(maxTokens !== undefined ? { max_tokens: maxTokens } : {}),
    ...(frequencyPenalty !== undefined && frequencyPenalty > 0
      ? { frequency_penalty: frequencyPenalty }
      : {}),
  };

  if (effectiveProvider === 'venice') {
    upstreamPayload.venice_parameters = { include_venice_system_prompt: false };
  }

  const res = await fetch(upstreamUrl, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      ...extraHeaders,
    },
    body: JSON.stringify(upstreamPayload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => `Error HTTP ${res.status}`);
    throw new Error(`Error de ${effectiveProvider} (${res.status}): ${sanitizeUpstreamError(errText, 240)}`);
  }

  if (!res.body) {
    throw new Error('La respuesta del proveedor no incluyó un stream.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let reportedResolvedModel = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') return;

        try {
          const parsed = JSON.parse(payload) as {
            model?: string;
            choices?: Array<{
              delta?: {
                content?: string;
                reasoning_content?: string;
                reasoning?: string;
              };
            }>;
          };

          if (
            typeof parsed.model === 'string' &&
            parsed.model &&
            parsed.model !== reportedResolvedModel
          ) {
            reportedResolvedModel = parsed.model;
            onModelInfo?.({
              id: model.id,
              name: displayName,
              apiModelId: parsed.model,
              provider: effectiveProvider,
            });
          }

          const delta = parsed.choices?.[0]?.delta;
          const reasoning = delta?.reasoning_content ?? delta?.reasoning ?? '';
          const content = delta?.content ?? '';
          if (reasoning && onReasoning) onReasoning(reasoning);
          if (content) onToken(content);
        } catch {
          // ignore keepalive chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export type ImageQualityProfile = 'quality' | 'speed' | 'cost';

export interface GenerateImageOptions {
  modelId: string;
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  steps?: number;
  seed?: number;
  safeMode?: boolean;
  qualityProfile?: ImageQualityProfile;
  referenceImageDataUrl?: string;
  referenceStrength?: number;
  settings: AppSettings;
}

export interface GenerateImageResult {
  imageDataUrl: string;
  seed: number;
  modelId: string;
}

export async function generateImage(opts: GenerateImageOptions): Promise<GenerateImageResult> {
  const model = resolveModel(opts.modelId, 'image');
  if (!model) {
    throw new Error('Modelo de imagen no encontrado.');
  }

  const prompt = opts.prompt.trim().slice(0, 2000);
  if (!prompt) {
    throw new Error('Escribe un prompt para generar la imagen.');
  }

  const qualityProfile =
    opts.qualityProfile === 'quality' || opts.qualityProfile === 'cost'
      ? opts.qualityProfile
      : 'speed';
  const defaultStepsByProfile =
    qualityProfile === 'quality' ? 38 : qualityProfile === 'cost' ? 12 : 20;
  const cfgScaleByProfile =
    qualityProfile === 'quality' ? 7.5 : qualityProfile === 'cost' ? 5.0 : 6.2;

  const width = clampNumber(opts.width, 256, 1536, 1024);
  const height = clampNumber(opts.height, 256, 1536, 1024);
  const steps = clampNumber(opts.steps, 8, 50, defaultStepsByProfile);
  const seed =
    typeof opts.seed === 'number' && Number.isFinite(opts.seed)
      ? Math.abs(Math.floor(opts.seed))
      : Math.floor(Math.random() * 1_000_000_000);
  const safeMode = Boolean(opts.safeMode);
  const referenceStrength = clampNumber(opts.referenceStrength, 0.1, 1, 0.65);

  if (model.provider === 'pollinations') {
    const result = await fetchPollinationsImage({
      prompt,
      model: model.apiModelId,
      width,
      height,
      seed,
      safeMode,
      enhance: qualityProfile === 'quality',
      timeoutMs: qualityProfile === 'quality' ? 30_000 : 22_000,
    });

    if (result.ok) {
      return {
        imageDataUrl: result.imageDataUrl,
        seed,
        modelId: model.id,
      };
    }

    // Fallback to direct image URL if browser CORS prevented binary fetch
    return {
      imageDataUrl: buildPollinationsDirectUrl({
        prompt,
        model: model.apiModelId,
        width,
        height,
        seed,
        safeMode,
        enhance: qualityProfile === 'quality',
      }),
      seed,
      modelId: model.id,
    };
  }

  if (model.provider === 'venice') {
    const apiKey = opts.settings.veniceKey?.trim() || '';
    if (!apiKey) {
      throw new Error(
        'Falta tu API Key de Venice. Agrégala en Ajustes (⚙️) o usa FLUX.1 Schnell (Gratis).'
      );
    }

    const useEditEndpoint = Boolean(opts.referenceImageDataUrl) && model.subType === 'edit';
    const veniceUrl = useEditEndpoint
      ? 'https://api.venice.ai/api/v1/image/edit'
      : 'https://api.venice.ai/api/v1/image/generate';

    const venicePayload = useEditEndpoint
      ? {
          model: model.apiModelId,
          prompt,
          image: opts.referenceImageDataUrl,
          safe_mode: safeMode,
        }
      : {
          model: model.apiModelId,
          prompt,
          negative_prompt: opts.negativePrompt?.slice(0, 1000) ?? '',
          width,
          height,
          steps,
          cfg_scale: cfgScaleByProfile,
          seed,
          safe_mode: safeMode,
          hide_watermark: true,
          ...(opts.referenceImageDataUrl
            ? {
                image: opts.referenceImageDataUrl,
                strength: referenceStrength,
              }
            : {}),
        };

    const res = await fetch(veniceUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(45_000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(venicePayload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => 'Error desconocido');
      throw new Error(`Error de Venice Image (${res.status}): ${sanitizeUpstreamError(errText, 240)}`);
    }

    const data = (await res.json()) as { images?: string[] };
    const b64 = data.images?.[0];
    if (!b64 || typeof b64 !== 'string') {
      throw new Error('Venice no devolvió ninguna imagen.');
    }

    const imageDataUrl = b64.startsWith('data:image/') ? b64 : `data:image/png;base64,${b64}`;
    return { imageDataUrl, seed, modelId: model.id };
  }

  throw new Error('Proveedor de imagen no soportado.');
}

export type VideoAspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | '21:9';

export interface GenerateVideoOptions {
  modelId: string;
  prompt: string;
  aspectRatio: VideoAspectRatio;
  durationSeconds: number;
  qualityProfile?: ImageQualityProfile;
  referenceImageDataUrl?: string;
  settings: AppSettings;
}

export interface GenerateVideoResult {
  kind: 'storyboard' | 'video' | 'queued';
  posterDataUrl?: string;
  videoUrl?: string;
  queueId?: string;
  durationSeconds: number;
  aspectRatio: VideoAspectRatio;
  modelId: string;
  notice?: string;
}

export async function generateVideo(opts: GenerateVideoOptions): Promise<GenerateVideoResult> {
  const model = resolveModel(opts.modelId, 'video');
  if (!model) {
    throw new Error('Modelo de video no encontrado.');
  }

  const prompt = opts.prompt.trim().slice(0, 1500);
  if (!prompt) {
    throw new Error('Escribe un prompt para generar el video.');
  }

  const duration = clampNumber(opts.durationSeconds, 3, 10, 5);
  const aspectRatio = opts.aspectRatio;
  const qualityProfile =
    opts.qualityProfile === 'quality' || opts.qualityProfile === 'cost'
      ? opts.qualityProfile
      : 'speed';

  if (model.provider === 'demo' || model.provider === 'pollinations') {
    const baseDims =
      aspectRatio === '9:16'
        ? { w: 720, h: 1280 }
        : aspectRatio === '1:1'
          ? { w: 1024, h: 1024 }
          : aspectRatio === '4:3'
            ? { w: 1024, h: 768 }
            : aspectRatio === '21:9'
              ? { w: 1344, h: 576 }
              : { w: 1280, h: 720 };
    const scale = qualityProfile === 'quality' ? 1.15 : qualityProfile === 'cost' ? 0.75 : 1;
    const dims = {
      w: Math.max(256, Math.min(1536, Math.round((baseDims.w * scale) / 64) * 64)),
      h: Math.max(256, Math.min(1536, Math.round((baseDims.h * scale) / 64) * 64)),
    };
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const fullPrompt = `${prompt}, cinematic film frame, motion blur, movie still`;
    const modelName = qualityProfile === 'cost' ? 'turbo' : 'flux';

    const result = await fetchPollinationsImage({
      prompt: fullPrompt,
      model: modelName,
      width: dims.w,
      height: dims.h,
      seed,
      safeMode: false,
      enhance: qualityProfile === 'quality',
      timeoutMs: qualityProfile === 'quality' ? 28_000 : 22_000,
    });

    const posterDataUrl = result.ok
      ? result.imageDataUrl
      : buildPollinationsDirectUrl({
          prompt: fullPrompt,
          model: modelName,
          width: dims.w,
          height: dims.h,
          seed,
          safeMode: false,
          enhance: qualityProfile === 'quality',
        });

    return {
      kind: 'storyboard',
      posterDataUrl,
      durationSeconds: duration,
      aspectRatio,
      modelId: model.id,
      notice:
        'Modo Preview Storyboard gratis ($0). Conecta tu Venice API Key en Ajustes para renderizado de video real MP4 (MiniMax H3 Chili / Kling).',
    };
  }

  if (model.provider === 'venice') {
    const apiKey = opts.settings.veniceKey?.trim() || '';
    if (!apiKey) {
      throw new Error(
        'Falta tu API Key de Venice para video real MP4. Agrégala en Ajustes (⚙️) o usa "Storyboard Preview (Gratis)".'
      );
    }

    const res = await fetch('https://api.venice.ai/api/v1/video/queue', {
      method: 'POST',
      signal: AbortSignal.timeout(60_000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model.apiModelId,
        prompt,
        aspect_ratio: aspectRatio,
        duration: `${duration}s`,
        ...(opts.referenceImageDataUrl ? { image_url: opts.referenceImageDataUrl } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => 'Error desconocido');
      throw new Error(`Error de Venice Video (${res.status}): ${sanitizeUpstreamError(errText, 240)}`);
    }

    const data = (await res.json()) as { video_url?: string; queue_id?: string };
    return {
      kind: data.video_url ? 'video' : 'queued',
      videoUrl: data.video_url,
      queueId: data.queue_id,
      durationSeconds: duration,
      aspectRatio,
      modelId: model.id,
    };
  }

  throw new Error('Proveedor de video no soportado.');
}

const TITLE_SYSTEM_PROMPT =
  'Genera únicamente un título breve, claro y descriptivo (de 2 a 6 palabras) que resuma el tema principal de la conversación. Responde en el mismo idioma que el usuario. No uses comillas, ni viñetas, ni prefijos como "Título:", ni punto final.';

async function requestUpstreamTitle(
  url: string,
  headers: Record<string, string>,
  model: string,
  userMessage: string,
  assistantMessage: string
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const snippetUser = userMessage.slice(0, 600);
    const snippetAssistant = assistantMessage.slice(0, 600);
    const prompt = snippetAssistant
      ? `Mensaje del usuario:\n${snippetUser}\n\nRespuesta inicial:\n${snippetAssistant}\n\nTítulo:`
      : `Mensaje del usuario:\n${snippetUser}\n\nTítulo:`;

    const res = await fetch(url, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: TITLE_SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        temperature: 0.25,
        max_tokens: 32,
        stream: false,
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;
    return cleanGeneratedTitle(raw) || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateConversationTitle(opts: {
  userMessage: string;
  assistantMessage: string;
  modelId: string;
  settings: AppSettings;
}): Promise<string | null> {
  const userMessage = opts.userMessage.trim();
  const assistantMessage = opts.assistantMessage.trim();
  if (!userMessage) return null;

  const fallbackTitle = generateInstantSmartTitle(userMessage, assistantMessage);
  const openrouterKey = opts.settings.openrouterKey?.trim() || '';
  const veniceKey = opts.settings.veniceKey?.trim() || '';
  const customBaseUrl = normalizeCustomBaseUrl(opts.settings.customBaseUrl || '');
  const customApiKey = opts.settings.customApiKey?.trim() || '';
  const resolved = resolveModel(opts.modelId, 'text');

  let aiTitle: string | null = null;

  if (veniceKey && (!resolved || resolved.provider === 'venice')) {
    aiTitle = await requestUpstreamTitle(
      'https://api.venice.ai/api/v1/chat/completions',
      {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${veniceKey}`,
      },
      'deepseek-v4-flash',
      userMessage,
      assistantMessage
    );
  }

  if (!aiTitle && openrouterKey) {
    const orModel =
      resolved?.provider === 'openrouter' && resolved.apiModelId
        ? resolved.apiModelId
        : 'nvidia/nemotron-3.5-lightning:free';
    aiTitle = await requestUpstreamTitle(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openrouterKey}`,
        'HTTP-Referer': getAppReferer(),
        'X-Title': 'UnboundAI',
      },
      orModel,
      userMessage,
      assistantMessage
    );
  }

  if (!aiTitle && customBaseUrl) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (customApiKey) headers.Authorization = `Bearer ${customApiKey}`;
    aiTitle = await requestUpstreamTitle(
      `${customBaseUrl}/chat/completions`,
      headers,
      opts.settings.customModelName?.trim() || 'default',
      userMessage,
      assistantMessage
    );
  }

  return aiTitle || fallbackTitle;
}
