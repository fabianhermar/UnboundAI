'use client';

import { addTransitionType, startTransition, useEffect, useMemo, useRef, useState, ViewTransition } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Menu } from 'lucide-react';
import { ALL_MODELS } from './shared/models';
import {
  db,
  DEFAULT_SETTINGS,
  ensureSeeded,
  normalizeSettings,
  wipeAllLocalData,
  type AppSettings,
  type Character,
  type ChatFolder,
  type ChatMessage,
  type InlineGeneratedImage,
  type MessageAttachment,
  type SearchSource,
  type ToolStepRecord,
} from './lib/db';
import { generateConversationTitle, streamChatCompletion, type ResolvedModelInfo } from './lib/api';
import { generateInstantSmartTitle } from './lib/utils/chat-title';
import { Sidebar, type ActiveTab } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { ImageStudio } from './components/ImageStudio';
import { VideoStudio } from './components/VideoStudio';
import { AudioStudio } from './components/AudioStudio';
import { CharactersView } from './components/CharactersView';
import { SettingsModal } from './components/SettingsModal';
import { CommandPalette } from './components/CommandPalette';

interface AppProps {
  initialTab?: ActiveTab;
  initialModelId?: string;
  initialPrompt?: string;
}

export function App({ initialTab = 'chat', initialModelId, initialPrompt }: AppProps) {
  const catalog = ALL_MODELS;
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);

  function handleTabChange(nextTab: ActiveTab) {
    if (nextTab === activeTab) return;
    startTransition(() => {
      addTransitionType('tab-switch');
      setActiveTab(nextTab);
    });
  }
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [modelId, setModelId] = useState<string>(initialModelId || 'demo-unbound');
  const [agentMode, setAgentMode] = useState<boolean>(true);
  const [incognitoMode, setIncognitoMode] = useState<boolean>(false);
  const [incognitoMessages, setIncognitoMessages] = useState<ChatMessage[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string | undefined>(undefined);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.95);
  const [maxTokens, setMaxTokens] = useState(4096);
  const [frequencyPenalty, setFrequencyPenalty] = useState(0);
  const [maxHistoryMessages, setMaxHistoryMessages] = useState(30);
  const [allowAgentScrape, setAllowAgentScrape] = useState(true);
  const [allowAgentImageGen, setAllowAgentImageGen] = useState(true);
  const [customSystemPrompt, setCustomSystemPrompt] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingReasoning, setStreamingReasoning] = useState('');
  const [streamingSources, setStreamingSources] = useState<SearchSource[]>([]);
  const [streamingToolSteps, setStreamingToolSteps] = useState<ToolStepRecord[]>([]);
  const [streamingImages, setStreamingImages] = useState<InlineGeneratedImage[]>([]);
  const [streamingModelInfo, setStreamingModelInfo] = useState<ResolvedModelInfo | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const rawSettings = useLiveQuery(() => db.settings.get('default'));
  const settings = useMemo(() => normalizeSettings(rawSettings), [rawSettings]);

  useEffect(() => {
    void ensureSeeded();
  }, []);

  const textModels = useMemo(() => catalog.filter((m) => m.modality === 'text'), [catalog]);
  const imageModels = useMemo(() => catalog.filter((m) => m.modality === 'image'), [catalog]);
  const videoModels = useMemo(() => catalog.filter((m) => m.modality === 'video'), [catalog]);
  const audioModels = useMemo(() => catalog.filter((m) => m.modality === 'audio'), [catalog]);

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync security/limit defaults when settings load for a fresh chat
  useEffect(() => {
    if (!activeConversationId) {
      setMaxTokens(settings.defaultMaxTokens);
      setTopP(settings.defaultTopP);
      setFrequencyPenalty(settings.defaultFrequencyPenalty);
      setMaxHistoryMessages(settings.maxHistoryMessages);
      setAllowAgentScrape(settings.allowAgentScrape);
      setAllowAgentImageGen(settings.allowAgentImageGen);
    }
  }, [
    activeConversationId,
    settings.defaultMaxTokens,
    settings.defaultTopP,
    settings.defaultFrequencyPenalty,
    settings.maxHistoryMessages,
    settings.allowAgentScrape,
    settings.allowAgentImageGen,
  ]);
  const conversations = useLiveQuery(() => db.conversations.orderBy('updatedAt').reverse().toArray()) ?? [];
  const characters = useLiveQuery(() => db.characters.orderBy('createdAt').reverse().toArray()) ?? [];
  const images = useLiveQuery(() => db.images.orderBy('createdAt').reverse().toArray()) ?? [];
  const videos = useLiveQuery(() => db.videos.orderBy('createdAt').reverse().toArray()) ?? [];
  const dbMessages =
    useLiveQuery(
      async (): Promise<ChatMessage[]> =>
        activeConversationId
          ? db.messages.where('conversationId').equals(activeConversationId).sortBy('createdAt')
          : [],
      [activeConversationId]
    ) ?? [];

  const messages = incognitoMode ? incognitoMessages : dbMessages;
  const activeCharacter = characters.find((c) => c.id === activeCharacterId);

  function resetStreamingState() {
    abortRef.current?.abort();
    setIsStreaming(false);
    setStreamingText('');
    setStreamingReasoning('');
    setStreamingSources([]);
    setStreamingToolSteps([]);
    setStreamingImages([]);
    setStreamingModelInfo(null);
    setChatError(null);
  }

  function handleNewChat(overrideAgentMode?: boolean) {
    resetStreamingState();
    setActiveConversationId(null);
    setActiveCharacterId(undefined);
    setCustomSystemPrompt('');
    setIncognitoMessages([]);
    if (typeof overrideAgentMode === 'boolean') {
      setAgentMode(overrideAgentMode);
    }
  }

  async function handleSelectConversation(id: string) {
    resetStreamingState();
    setIncognitoMode(false);
    setActiveConversationId(id);
    const conv = await db.conversations.get(id);
    if (conv) {
      setModelId(conv.modelId);
      setActiveCharacterId(conv.characterId);
      setCustomSystemPrompt(conv.systemPromptOverride ?? '');
      if (typeof conv.temperatureOverride === 'number') {
        setTemperature(conv.temperatureOverride);
      }
      if (typeof conv.topPOverride === 'number') {
        setTopP(conv.topPOverride);
      }
      if (typeof conv.maxTokensOverride === 'number') {
        setMaxTokens(conv.maxTokensOverride);
      }
      if (typeof conv.frequencyPenaltyOverride === 'number') {
        setFrequencyPenalty(conv.frequencyPenaltyOverride);
      }
      if (typeof conv.maxHistoryOverride === 'number') {
        setMaxHistoryMessages(conv.maxHistoryOverride);
      }
    }
  }

  async function handleDeleteConversation(id: string) {
    await db.messages.where('conversationId').equals(id).delete();
    await db.conversations.delete(id);
    if (activeConversationId === id) {
      handleNewChat();
    }
  }

  async function handleTogglePin(id: string, pinned: boolean) {
    await db.conversations.update(id, { pinned });
  }

  async function handleChangeFolder(id: string, folder: ChatFolder) {
    await db.conversations.update(id, { folder });
  }

  async function handleStartCharacterChat(char: Character) {
    handleNewChat(false);
    setIncognitoMode(false);
    setActiveCharacterId(char.id);
    setTemperature(char.temperature);
    const hasKeys = Boolean(settings.openrouterKey || settings.veniceKey || settings.customBaseUrl);
    const chosenModel = hasKeys ? char.defaultModelId : 'demo-unbound';
    setModelId(chosenModel);
    setActiveTab('chat');

    // Seed automatic First Message if the character defines one
    if (char.firstMessage) {
      const convId = crypto.randomUUID();
      const now = Date.now();
      await db.conversations.put({
        id: convId,
        title: `Chat con ${char.name}`,
        modelId: chosenModel,
        characterId: char.id,
        folder: 'Creativo',
        temperatureOverride: char.temperature,
        createdAt: now,
        updatedAt: now,
      });
      await db.messages.put({
        id: crypto.randomUUID(),
        conversationId: convId,
        role: 'assistant',
        content: char.firstMessage,
        modelId: chosenModel,
        createdAt: now,
      });
      setActiveConversationId(convId);
    }
  }

  async function runAssistantTurn(convId: string | null, historySnapshot: ChatMessage[]) {
    const apiMessages: Array<{
      role: 'system' | 'user' | 'assistant';
      content: string;
      attachments?: MessageAttachment[];
    }> = [];

    const effectiveSystemPrompt = customSystemPrompt.trim() || activeCharacter?.systemPrompt;
    if (effectiveSystemPrompt) {
      apiMessages.push({ role: 'system', content: effectiveSystemPrompt });
    }
    const windowedHistory = historySnapshot.slice(-Math.max(2, maxHistoryMessages));
    for (const m of windowedHistory) {
      apiMessages.push({ role: m.role, content: m.content, attachments: m.attachments });
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);
    setStreamingText('');
    setStreamingReasoning('');
    setStreamingSources([]);
    setStreamingToolSteps([]);
    setStreamingImages([]);

    let accumulated = '';
    let accumulatedReasoning = '';
    let collectedSources: SearchSource[] = [];
    const collectedStepsMap = new Map<string, ToolStepRecord>();
    const collectedImages: InlineGeneratedImage[] = [];
    let resolvedInfo: ResolvedModelInfo | null = null;
    const selectedModelObj = textModels.find((m) => m.id === modelId);

    // Batch high-frequency SSE token & reasoning updates via rAF (~60fps) to prevent main-thread stutter
    let rafId: number | null = null;
    let dirtyText = false;
    let dirtyReasoning = false;
    const flushStreamFrame = () => {
      rafId = null;
      if (dirtyText) {
        dirtyText = false;
        setStreamingText(accumulated);
      }
      if (dirtyReasoning) {
        dirtyReasoning = false;
        setStreamingReasoning(accumulatedReasoning);
      }
    };
    const scheduleStreamFlush = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushStreamFrame);
      }
    };

    try {
      await streamChatCompletion({
        modelId,
        modelName: selectedModelObj?.name,
        messages: apiMessages,
        temperature,
        topP,
        maxTokens,
        frequencyPenalty,
        maxHistoryMessages,
        allowAgentScrape,
        allowAgentImageGen,
        webSearch: webSearchEnabled,
        agentMode,
        settings,
        signal: controller.signal,
        onModelInfo: (info) => {
          resolvedInfo = info;
          setStreamingModelInfo(info);
        },
        onSources: (sources) => {
          collectedSources = sources;
          setStreamingSources(sources);
        },
        onToolStep: (step) => {
          collectedStepsMap.set(step.id, step);
          setStreamingToolSteps(Array.from(collectedStepsMap.values()));
        },
        onGeneratedImage: (img) => {
          collectedImages.push(img);
          setStreamingImages([...collectedImages]);
        },
        onReasoning: (chunk) => {
          accumulatedReasoning += chunk;
          dirtyReasoning = true;
          scheduleStreamFlush();
        },
        onToken: (token) => {
          accumulated += token;
          dirtyText = true;
          scheduleStreamFlush();
        },
      });

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      flushStreamFrame();

      if (accumulated.trim() || collectedImages.length > 0) {
        const info = resolvedInfo as ResolvedModelInfo | null;
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          conversationId: convId ?? 'incognito',
          role: 'assistant',
          content: accumulated,
          reasoning: accumulatedReasoning.trim() || undefined,
          modelId,
          resolvedModel: info?.apiModelId,
          provider: info?.provider,
          sources: collectedSources.length > 0 ? collectedSources : undefined,
          toolSteps:
            collectedStepsMap.size > 0 ? Array.from(collectedStepsMap.values()) : undefined,
          generatedImages: collectedImages.length > 0 ? collectedImages : undefined,
          createdAt: Date.now(),
        };

        if (incognitoMode || !convId) {
          setIncognitoMessages((prev) => [...prev, assistantMsg]);
        } else {
          await db.messages.put(assistantMsg);

          // On the first user+assistant exchange, refine the chat title contextually (ChatGPT / Gemini style)
          const userMessagesInTurn = historySnapshot.filter((m) => m.role === 'user');
          if (userMessagesInTurn.length === 1 && accumulated.trim()) {
            const firstUserContent = userMessagesInTurn[0].content;
            const targetConvId = convId;
            const currentSettings = settings;
            const currentModelId = modelId;
            void generateConversationTitle({
              userMessage: firstUserContent,
              assistantMessage: accumulated,
              modelId: currentModelId,
              settings: currentSettings,
            }).then((aiTitle) => {
              if (aiTitle) {
                void db.conversations.update(targetConvId, { title: aiTitle });
              }
            });
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setChatError((err as Error).message);
      }
    } finally {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setIsStreaming(false);
      setStreamingText('');
      setStreamingReasoning('');
      setStreamingSources([]);
      setStreamingToolSteps([]);
      setStreamingImages([]);
      setStreamingModelInfo(null);
      abortRef.current = null;
    }
  }

  async function handleSendMessage(content: string, attachments: MessageAttachment[]) {
    setChatError(null);
    const now = Date.now();

    if (incognitoMode) {
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        conversationId: 'incognito',
        role: 'user',
        content,
        attachments: attachments.length > 0 ? attachments : undefined,
        createdAt: now,
      };
      const nextHistory = [...incognitoMessages, userMsg];
      setIncognitoMessages(nextHistory);
      await runAssistantTurn(null, nextHistory);
      return;
    }

    let convId = activeConversationId;
    if (!convId) {
      convId = crypto.randomUUID();
      await db.conversations.put({
        id: convId,
        title: generateInstantSmartTitle(content),
        modelId,
        characterId: activeCharacterId,
        folder: 'General',
        systemPromptOverride: customSystemPrompt.trim() || undefined,
        temperatureOverride: temperature,
        topPOverride: topP,
        maxTokensOverride: maxTokens,
        frequencyPenaltyOverride: frequencyPenalty,
        maxHistoryOverride: maxHistoryMessages,
        createdAt: now,
        updatedAt: now,
      });
      setActiveConversationId(convId);
    } else {
      await db.conversations.update(convId, {
        updatedAt: now,
        modelId,
        systemPromptOverride: customSystemPrompt.trim() || undefined,
        temperatureOverride: temperature,
        topPOverride: topP,
        maxTokensOverride: maxTokens,
        frequencyPenaltyOverride: frequencyPenalty,
        maxHistoryOverride: maxHistoryMessages,
      });
    }

    await db.messages.put({
      id: crypto.randomUUID(),
      conversationId: convId,
      role: 'user',
      content,
      attachments: attachments.length > 0 ? attachments : undefined,
      createdAt: now,
    });

    const history = await db.messages.where('conversationId').equals(convId).sortBy('createdAt');
    await runAssistantTurn(convId, history);
  }

  async function handleRegenerateLast() {
    if (isStreaming) return;
    if (incognitoMode) {
      const last = incognitoMessages[incognitoMessages.length - 1];
      if (!last || last.role !== 'assistant') return;
      const trimmed = incognitoMessages.slice(0, -1);
      setIncognitoMessages(trimmed);
      setChatError(null);
      await runAssistantTurn(null, trimmed);
      return;
    }

    if (!activeConversationId) return;
    const history = await db.messages
      .where('conversationId')
      .equals(activeConversationId)
      .sortBy('createdAt');
    const last = history[history.length - 1];
    if (!last || last.role !== 'assistant') return;

    await db.messages.delete(last.id);
    setChatError(null);
    await runAssistantTurn(activeConversationId, history.slice(0, -1));
  }

  async function handleSaveSettings(next: AppSettings) {
    await db.settings.put(next);
    if (modelId === 'demo-unbound') {
      if (next.veniceKey.trim()) {
        setModelId('venice:text:venice-uncensored-1-2');
      } else if (next.openrouterKey.trim()) {
        setModelId('openrouter:text:openrouter/free');
      }
    }
  }

  async function handleWipeData(includeKeys = false) {
    await wipeAllLocalData(includeKeys);
    handleNewChat();
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#07070A] text-[#F5F2EB]">
      {/* Desktop Sidebar */}
      <div className="hidden h-full shrink-0 md:block">
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={(id) => void handleSelectConversation(id)}
          onNewChat={() => handleNewChat()}
          onDeleteConversation={(id) => void handleDeleteConversation(id)}
          onTogglePinConversation={(id, pinned) => void handleTogglePin(id, pinned)}
          onChangeConversationFolder={(id, folder) => void handleChangeFolder(id, folder)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <Sidebar
            activeTab={activeTab}
            onTabChange={handleTabChange}
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={(id) => void handleSelectConversation(id)}
            onNewChat={() => handleNewChat()}
            onDeleteConversation={(id) => void handleDeleteConversation(id)}
            onTogglePinConversation={(id, pinned) => void handleTogglePin(id, pinned)}
            onChangeConversationFolder={(id, folder) => void handleChangeFolder(id, folder)}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenCommandPalette={() => setCommandOpen(true)}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <div
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Workspace Canvas */}
      <main className="flex min-w-0 flex-1 flex-col bg-[#07070A]">
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0B0D11] px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-[10px] p-1.5 text-[#D4D4D8] hover:bg-white/[0.06]"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-[#F5F2EB]">
            UnboundAI
          </span>
          <div className="w-8" />
        </div>

        <div className="min-h-0 flex-1 overflow-hidden bg-[#07070A]">
          <ViewTransition
            key={activeTab}
            enter={{ 'tab-switch': 'tab-crossfade', default: 'none' }}
            exit={{ 'tab-switch': 'tab-crossfade', default: 'none' }}
            default="none"
          >
            <div className="h-full w-full animate-tab-enter">
              {activeTab === 'chat' && (
                <ChatView
                  messages={messages}
                  textModels={textModels}
                  modelId={modelId}
                  onModelChange={setModelId}
                  agentMode={agentMode}
                  onToggleAgentMode={setAgentMode}
                  incognitoMode={incognitoMode}
                  onToggleIncognito={() => {
                    resetStreamingState();
                    setIncognitoMessages([]);
                    setIncognitoMode((v) => !v);
                  }}
                  activeCharacter={activeCharacter}
                  onClearCharacter={() => setActiveCharacterId(undefined)}
                  settings={settings}
                  webSearchEnabled={webSearchEnabled}
                  onToggleWebSearch={() => setWebSearchEnabled((v) => !v)}
                  temperature={temperature}
                  onTemperatureChange={setTemperature}
                  topP={topP}
                  onTopPChange={setTopP}
                  maxTokens={maxTokens}
                  onMaxTokensChange={setMaxTokens}
                  frequencyPenalty={frequencyPenalty}
                  onFrequencyPenaltyChange={setFrequencyPenalty}
                  maxHistoryMessages={maxHistoryMessages}
                  onMaxHistoryMessagesChange={setMaxHistoryMessages}
                  allowAgentScrape={allowAgentScrape}
                  onToggleAllowAgentScrape={() => setAllowAgentScrape((v) => !v)}
                  allowAgentImageGen={allowAgentImageGen}
                  onToggleAllowAgentImageGen={() => setAllowAgentImageGen((v) => !v)}
                  onResetChatLimits={() => {
                    setTemperature(0.7);
                    setTopP(settings.defaultTopP);
                    setMaxTokens(settings.defaultMaxTokens);
                    setFrequencyPenalty(settings.defaultFrequencyPenalty);
                    setMaxHistoryMessages(settings.maxHistoryMessages);
                    setAllowAgentScrape(settings.allowAgentScrape);
                    setAllowAgentImageGen(settings.allowAgentImageGen);
                  }}
                  customSystemPrompt={customSystemPrompt}
                  onCustomSystemPromptChange={setCustomSystemPrompt}
                  isStreaming={isStreaming}
                  streamingText={streamingText}
                  streamingReasoning={streamingReasoning}
                  streamingSources={streamingSources}
                  streamingToolSteps={streamingToolSteps}
                  streamingImages={streamingImages}
                  streamingModelInfo={streamingModelInfo}
                  error={chatError}
                  onSendMessage={handleSendMessage}
                  onRegenerateLast={handleRegenerateLast}
                  onStopStreaming={() => abortRef.current?.abort()}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onOpenCommandPalette={() => setCommandOpen(true)}
                  onOpenImageStudio={() => handleTabChange('images')}
                  onOpenVideoStudio={() => handleTabChange('video')}
                  onOpenCharacters={() => handleTabChange('characters')}
                  initialPrompt={initialPrompt}
                />
              )}

              {activeTab === 'images' && (
                <ImageStudio
                  imageModels={imageModels}
                  images={images}
                  settings={settings}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {activeTab === 'video' && (
                <VideoStudio
                  videoModels={videoModels}
                  videos={videos}
                  settings={settings}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {activeTab === 'audio' && (
                <AudioStudio audioModels={audioModels} settings={settings} />
              )}

              {activeTab === 'characters' && (
                <CharactersView
                  characters={characters}
                  settings={settings}
                  onStartCharacterChat={(char) => void handleStartCharacterChat(char)}
                />
              )}
            </div>
          </ViewTransition>
        </div>
      </main>

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onWipeData={handleWipeData}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        conversations={conversations}
        onSelectConversation={(id) => void handleSelectConversation(id)}
        onNavigate={handleTabChange}
        onNewChat={(isAgent) => handleNewChat(isAgent)}
        onToggleIncognito={() => {
          resetStreamingState();
          setIncognitoMessages([]);
          setIncognitoMode((v) => !v);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />
    </div>
  );
}
