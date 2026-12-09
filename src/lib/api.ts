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

function buildAuthHeaders(settings: AppSettings): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = settings.appAccessToken?.trim();
  if (token) {
    headers['X-Unbound-Token'] = token;
  }
  return headers;
}

export async function streamChatCompletion({
  modelId,
  modelName,
  messages,
  temperature,
  topP,
  maxTokens,
  frequencyPenalty,
  maxHistoryMessages,
  allowAgentScrape,
  allowAgentImageGen,
  webSearch,
  agentMode,
  settings,
  onToken,
  onReasoning,
  onSources,
  onToolStep,
  onGeneratedImage,
  onModelInfo,
  signal,
}: StreamChatOptions): Promise<void> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: buildAuthHeaders(settings),
    signal,
    body: JSON.stringify({
      modelId,
      modelName,
      customModelName: settings.customModelName,
      messages,
      temperature,
      topP,
      maxTokens,
      frequencyPenalty,
      maxHistoryMessages,
      allowAgentScrape,
      allowAgentImageGen,
      webSearch: Boolean(webSearch),
      agentMode: Boolean(agentMode),
      keys: {
        openrouter: settings.openrouterKey,
        venice: settings.veniceKey,
        customBaseUrl: settings.customBaseUrl,
        customApiKey: settings.customApiKey,
      },
    }),
  });

  if (!res.ok) {
    let msg = `Error HTTP ${res.status}`;
    try {
      const json = (await res.json()) as { error?: string };
      if (json.error) msg = json.error;
    } catch {
      // keep default message
    }
    throw new Error(msg);
  }

  if (!res.body) {
    throw new Error('La respuesta del servidor no incluyó un stream.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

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
            content?: string;
            reasoning?: string;
            sources?: SearchSource[];
            toolStep?: ToolStepRecord;
            generatedImage?: InlineGeneratedImage;
            modelInfo?: ResolvedModelInfo;
          };
          if (parsed.modelInfo && onModelInfo) onModelInfo(parsed.modelInfo);
          if (parsed.sources && onSources) onSources(parsed.sources);
          if (parsed.toolStep && onToolStep) onToolStep(parsed.toolStep);
          if (parsed.generatedImage && onGeneratedImage) onGeneratedImage(parsed.generatedImage);
          if (parsed.reasoning && onReasoning) onReasoning(parsed.reasoning);
          if (parsed.content) onToken(parsed.content);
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
  const res = await fetch('/api/images/generate', {
    method: 'POST',
    headers: buildAuthHeaders(opts.settings),
    body: JSON.stringify({
      modelId: opts.modelId,
      prompt: opts.prompt,
      negativePrompt: opts.negativePrompt,
      width: opts.width,
      height: opts.height,
      steps: opts.steps,
      seed: opts.seed,
      safeMode: Boolean(opts.safeMode),
      qualityProfile: opts.qualityProfile,
      referenceImageDataUrl: opts.referenceImageDataUrl,
      referenceStrength: opts.referenceStrength,
      keys: {
        venice: opts.settings.veniceKey,
      },
    }),
  });

  const data = (await res.json()) as GenerateImageResult & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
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
  const res = await fetch('/api/video/generate', {
    method: 'POST',
    headers: buildAuthHeaders(opts.settings),
    body: JSON.stringify({
      modelId: opts.modelId,
      prompt: opts.prompt,
      aspectRatio: opts.aspectRatio,
      durationSeconds: opts.durationSeconds,
      qualityProfile: opts.qualityProfile,
      referenceImageDataUrl: opts.referenceImageDataUrl,
      keys: {
        venice: opts.settings.veniceKey,
      },
    }),
  });

  const data = (await res.json()) as GenerateVideoResult & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}
