import Dexie, { type EntityTable } from 'dexie';
import { STARTER_CHARACTERS, STARTER_MINDS_VERSION } from '@/data/starter-minds';

export { STARTER_CHARACTERS, STARTER_MINDS_VERSION };

export interface MessageAttachment {
  id: string;
  name: string;
  type: 'image' | 'text';
  mimeType: string;
  dataUrl?: string;
  textContent?: string;
}

export interface SearchSource {
  title: string;
  url: string;
  snippet: string;
}

export interface ToolStepRecord {
  id: string;
  tool: 'web_search' | 'web_scrape' | 'generate_image' | 'auto_route';
  label: string;
  status: 'running' | 'done' | 'error';
  detail?: string;
}

export interface InlineGeneratedImage {
  dataUrl: string;
  prompt: string;
  seed: number;
}

export type ChatFolder = 'General' | 'Trabajo' | 'Creativo' | 'Código';

export const CHAT_FOLDERS: ChatFolder[] = ['General', 'Trabajo', 'Creativo', 'Código'];

export interface Conversation {
  id: string;
  title: string;
  modelId: string;
  characterId?: string;
  folder?: ChatFolder;
  pinned?: boolean;
  systemPromptOverride?: string;
  temperatureOverride?: number;
  topPOverride?: number;
  maxTokensOverride?: number;
  frequencyPenaltyOverride?: number;
  maxHistoryOverride?: number;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  reasoning?: string;
  modelId?: string;
  resolvedModel?: string;
  provider?: string;
  attachments?: MessageAttachment[];
  sources?: SearchSource[];
  toolSteps?: ToolStepRecord[];
  generatedImages?: InlineGeneratedImage[];
  createdAt: number;
}

export type MindCategory =
  | 'Ingeniería'
  | 'Diseño & Arte'
  | 'Estudio & Ciencia'
  | 'Negocios & Vida'
  | 'Creatividad';

export const MIND_CATEGORIES: MindCategory[] = [
  'Ingeniería',
  'Diseño & Arte',
  'Estudio & Ciencia',
  'Negocios & Vida',
  'Creatividad',
];

export interface Character {
  id: string;
  name: string;
  tagline: string;
  category?: MindCategory;
  capabilities?: string[];
  starterVersion?: number;
  avatarEmoji: string;
  avatarDataUrl?: string;
  firstMessage?: string;
  systemPrompt: string;
  defaultModelId: string;
  temperature: number;
  isUncensoredRecommended: boolean;
  createdAt: number;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  negativePrompt?: string;
  modelId: string;
  width: number;
  height: number;
  seed: number;
  dataUrl: string;
  createdAt: number;
}

export interface GeneratedVideo {
  id: string;
  prompt: string;
  modelId: string;
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:3' | '21:9';
  durationSeconds: number;
  kind: 'storyboard' | 'video' | 'queued';
  posterDataUrl?: string;
  videoUrl?: string;
  notice?: string;
  createdAt: number;
}

export interface AppSettings {
  id: 'default';
  openrouterKey: string;
  veniceKey: string;
  customBaseUrl: string;
  customApiKey: string;
  customModelName: string;
  defaultTextModelId: string;
  defaultImageModelId: string;
  // Security & limits configuration
  appAccessToken?: string;
  defaultMaxTokens?: number;
  defaultTopP?: number;
  defaultFrequencyPenalty?: number;
  maxHistoryMessages?: number;
  maxInputChars?: number;
  maxAttachmentSizeMb?: number;
  allowAgentScrape?: boolean;
  allowAgentImageGen?: boolean;
  allowArtifactScripts?: boolean;
}

class UnboundDB extends Dexie {
  conversations!: EntityTable<Conversation, 'id'>;
  messages!: EntityTable<ChatMessage, 'id'>;
  characters!: EntityTable<Character, 'id'>;
  images!: EntityTable<GeneratedImage, 'id'>;
  videos!: EntityTable<GeneratedVideo, 'id'>;
  settings!: EntityTable<AppSettings, 'id'>;

  constructor() {
    super('UnboundAI_PrivateDB');
    this.version(1).stores({
      conversations: 'id, updatedAt, characterId',
      messages: 'id, conversationId, createdAt',
      characters: 'id, createdAt',
      images: 'id, createdAt',
      settings: 'id',
    });
    this.version(2).stores({
      conversations: 'id, updatedAt, characterId, folder, pinned',
      messages: 'id, conversationId, createdAt',
      characters: 'id, createdAt',
      images: 'id, createdAt',
      videos: 'id, createdAt',
      settings: 'id',
    });
  }
}

export const db = new UnboundDB();

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'default',
  openrouterKey: '',
  veniceKey: '',
  customBaseUrl: '',
  customApiKey: '',
  customModelName: '',
  defaultTextModelId: 'demo-unbound',
  defaultImageModelId: 'pollinations-flux',
  appAccessToken: '',
  defaultMaxTokens: 4096,
  defaultTopP: 0.95,
  defaultFrequencyPenalty: 0,
  maxHistoryMessages: 30,
  maxInputChars: 12000,
  maxAttachmentSizeMb: 4,
  allowAgentScrape: true,
  allowAgentImageGen: true,
  allowArtifactScripts: true,
};

export function normalizeSettings(raw?: AppSettings): Required<AppSettings> {
  return {
    ...DEFAULT_SETTINGS,
    ...(raw ?? {}),
    id: 'default',
    openrouterKey: raw?.openrouterKey ?? '',
    veniceKey: raw?.veniceKey ?? '',
    customBaseUrl: raw?.customBaseUrl ?? '',
    customApiKey: raw?.customApiKey ?? '',
    customModelName: raw?.customModelName ?? '',
    defaultTextModelId: raw?.defaultTextModelId ?? 'demo-unbound',
    defaultImageModelId: raw?.defaultImageModelId ?? 'pollinations-flux',
    appAccessToken: raw?.appAccessToken ?? '',
    defaultMaxTokens: raw?.defaultMaxTokens ?? 4096,
    defaultTopP: raw?.defaultTopP ?? 0.95,
    defaultFrequencyPenalty: raw?.defaultFrequencyPenalty ?? 0,
    maxHistoryMessages: raw?.maxHistoryMessages ?? 30,
    maxInputChars: raw?.maxInputChars ?? 12000,
    maxAttachmentSizeMb: raw?.maxAttachmentSizeMb ?? 4,
    allowAgentScrape: raw?.allowAgentScrape ?? true,
    allowAgentImageGen: raw?.allowAgentImageGen ?? true,
    allowArtifactScripts: raw?.allowArtifactScripts ?? true,
  };
}

export async function ensureSeeded(): Promise<void> {
  const existingSettings = await db.settings.get('default');
  if (!existingSettings) {
    await db.settings.put(DEFAULT_SETTINGS);
  }

  const existingChars = await db.characters.toArray();
  const existingById = new Map(existingChars.map((c) => [c.id, c]));
  const toPut: Character[] = [];

  for (const starter of STARTER_CHARACTERS) {
    const current = existingById.get(starter.id);
    if (!current) {
      toPut.push(starter);
    } else if ((current.starterVersion ?? 0) < STARTER_MINDS_VERSION) {
      toPut.push({
        ...starter,
        avatarDataUrl: current.avatarDataUrl ?? starter.avatarDataUrl,
        createdAt: current.createdAt ?? starter.createdAt,
      });
    }
  }

  if (toPut.length > 0) {
    await db.characters.bulkPut(toPut);
  }
}

export async function wipeAllLocalData(includeKeys = false): Promise<void> {
  await Promise.all([
    db.conversations.clear(),
    db.messages.clear(),
    db.images.clear(),
    db.videos.clear(),
    ...(includeKeys ? [db.settings.put(DEFAULT_SETTINGS)] : []),
  ]);
}

export interface LocalBackupPayload {
  version: 1;
  exportedAt: string;
  conversations: Conversation[];
  messages: ChatMessage[];
  characters: Character[];
  images: GeneratedImage[];
  videos?: GeneratedVideo[];
}

export async function exportLocalBackup(): Promise<LocalBackupPayload> {
  const [conversations, messages, characters, images, videos] = await Promise.all([
    db.conversations.toArray(),
    db.messages.toArray(),
    db.characters.toArray(),
    db.images.toArray(),
    db.videos.toArray(),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    conversations,
    messages,
    characters,
    images,
    videos,
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

export async function importLocalBackup(payload: LocalBackupPayload): Promise<void> {
  if (!isRecord(payload) || payload.version !== 1) {
    throw new Error('Formato de backup inválido.');
  }

  const validConvs = Array.isArray(payload.conversations)
    ? payload.conversations
        .slice(0, 2000)
        .filter((c): c is Conversation => isRecord(c) && typeof c.id === 'string' && typeof c.title === 'string')
    : [];

  const validMessages = Array.isArray(payload.messages)
    ? payload.messages
        .slice(0, 25000)
        .filter(
          (m): m is ChatMessage =>
            isRecord(m) &&
            typeof m.id === 'string' &&
            typeof m.conversationId === 'string' &&
            typeof m.content === 'string' &&
            (m.role === 'user' || m.role === 'assistant' || m.role === 'system')
        )
    : [];

  const validChars = Array.isArray(payload.characters)
    ? payload.characters
        .slice(0, 500)
        .filter((c): c is Character => isRecord(c) && typeof c.id === 'string' && typeof c.name === 'string')
    : [];

  const validImages = Array.isArray(payload.images)
    ? payload.images
        .slice(0, 1000)
        .filter(
          (img): img is GeneratedImage =>
            isRecord(img) &&
            typeof img.id === 'string' &&
            typeof img.dataUrl === 'string' &&
            /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(img.dataUrl)
        )
    : [];

  const validVideos = Array.isArray(payload.videos)
    ? payload.videos
        .slice(0, 500)
        .filter((v): v is GeneratedVideo => isRecord(v) && typeof v.id === 'string' && typeof v.prompt === 'string')
    : [];

  await db.transaction(
    'rw',
    [db.conversations, db.messages, db.characters, db.images, db.videos],
    async () => {
      if (validConvs.length > 0) await db.conversations.bulkPut(validConvs);
      if (validMessages.length > 0) await db.messages.bulkPut(validMessages);
      if (validChars.length > 0) await db.characters.bulkPut(validChars);
      if (validImages.length > 0) await db.images.bulkPut(validImages);
      if (validVideos.length > 0) await db.videos.bulkPut(validVideos);
    }
  );
}
