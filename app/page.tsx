'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AvatarScene } from '@/components/avatar-scene';
import { ControlMenu } from '@/components/control-menu';
import { SettingsPanel } from '@/components/settings-panel';
import { AvatarCustomizationPanel } from '@/components/avatar-customization-panel';
import { useAiAssistant, type LLMModel, type VoiceProvider } from '@/hooks/use-ai-assistant';
import { useFullDuplexAudio } from '@/hooks/use-full-duplex-audio';
import { usePersonaPlex } from '@/hooks/use-persona-plex';
import { useAvatarModelManager } from '@/hooks/use-avatar-model-manager';

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAvatarCustomizationOpen, setIsAvatarCustomizationOpen] = useState(false);
  const [llmModel, setLlmModel] = useState<LLMModel>('gemini-2.0-flash');
  const [voiceProvider, setVoiceProvider] = useState<VoiceProvider>('google');
  const [speechSpeed, setSpeechSpeed] = useState(1);
  const [customEndpoint, setCustomEndpoint] = useState('');
  const [voicePrompt, setVoicePrompt] = useState<Blob | null>(null);
  const [rolePrompt, setRolePrompt] = useState('');
  const [selectedAvatarModel, setSelectedAvatarModel] = useState('three-avatar');
  const wsRef = useRef<WebSocket | null>(null);

  const avatarModelManager = useAvatarModelManager();

  // Initialize PersonaPlex with voice and role prompts
  const {
    isProcessing: isPersonaProcessing,
    error: personaError,
    currentViseme,
    initializeTalkingHead,
    playAudioChunk,
    updateVoicePrompt,
    updateRolePrompt,
  } = usePersonaPlex({
    voicePrompt,
    rolePrompt,
  });

  // Initialize full-duplex audio streaming
  const handleAudioChunk = useCallback(
    (chunk: Int16Array | Float32Array, sampleRate: number) => {
      // Send audio chunk via WebSocket
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        const audioMessage = {
          type: 'audio',
          data: chunk,
          format: chunk instanceof Int16Array ? 'int16' : 'float32',
          sampleRate,
        };
        wsRef.current.send(JSON.stringify(audioMessage));
        console.log('[v0] Audio chunk sent via WebSocket');
      }
    },
    []
  );

  const { isStreaming, error: audioError, startStreaming, stopStreaming } = useFullDuplexAudio(
    handleAudioChunk,
    {
      sampleRate: 16000,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    }
  );

  const { isListening, isProcessing, toggleMicrophone, sendMessage } = useAiAssistant({
    model: llmModel,
    voiceProvider,
    speechSpeed,
    customEndpoint,
  });

  // Setup WebSocket connection for real-time audio response
  useEffect(() => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl) {
      console.warn('[v0] NEXT_PUBLIC_BACKEND_URL not configured');
      return;
    }

    const ws = new WebSocket(backendUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('[v0] WebSocket connected for full-duplex audio');
    };

    ws.onmessage = async (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'audio') {
          // Convert received data to ArrayBuffer
          const audioBuffer = new ArrayBuffer(message.data.length * 2);
          const view = new Int16Array(audioBuffer);
          for (let i = 0; i < message.data.length; i++) {
            view[i] = message.data[i];
          }
          // Immediately play audio with lip-sync
          await playAudioChunk(audioBuffer, message.format || 'int16');
        }
      } catch (err) {
        console.error('[v0] Error processing WebSocket message:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('[v0] WebSocket error:', err);
    };

    ws.onclose = () => {
      console.log('[v0] WebSocket disconnected');
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [playAudioChunk]);

  useEffect(() => {
    document.body.classList.add('dark');
  }, []);

  return (
    <main className="w-full h-screen bg-black overflow-hidden flex flex-col">
      {/* Avatar Scene - Main Background */}
      <div className="absolute inset-0 z-0">
        <AvatarScene isListening={isStreaming} isSpeaking={isPersonaProcessing} />
      </div>

      {/* Content Layer */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {/* Header with status indicators */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-primary/10 bg-background/40 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <h1 className="text-lg font-semibold text-foreground">Holographic AI</h1>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
            {isListening && (
              <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded border border-primary/30">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span>Listening...</span>
              </div>
            )}

            {isProcessing && (
              <div className="flex items-center gap-2 px-3 py-1 bg-chart-4/10 rounded border border-chart-4/30">
                <div className="animate-spin">
                  <div className="w-1.5 h-1.5 rounded-full bg-chart-4" />
                </div>
                <span>Processing...</span>
              </div>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col md:flex-row items-stretch justify-center gap-4 md:gap-6 p-4 md:p-6 overflow-hidden pb-24 md:pb-6">
          {/* Sidebar - Visible on md and up */}
          <div className="hidden md:flex flex-col gap-4 w-64 flex-shrink-0">
            <div className="p-5 rounded-lg bg-card/50 border border-primary/20 backdrop-blur">
              <h2 className="text-sm font-mono text-primary mb-3">
                Configuration
              </h2>
              <div className="space-y-2 text-xs text-secondary-foreground">
                <div className="flex justify-between">
                  <span>Model:</span>
                  <span className="text-primary text-right truncate">{llmModel}</span>
                </div>
                <div className="flex justify-between">
                  <span>Voice:</span>
                  <span className="text-primary">{voiceProvider}</span>
                </div>
                <div className="flex justify-between">
                  <span>Speed:</span>
                  <span className="text-primary">{speechSpeed.toFixed(1)}x</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-lg bg-card/50 border border-primary/20 backdrop-blur">
              <h2 className="text-sm font-mono text-primary mb-3">Tips</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Use the menu at the bottom to access microphone, voice settings, and knowledge base uploads.
              </p>
            </div>
          </div>

          {/* Avatar Display - Center */}
          <div className="flex-1 min-h-96 md:min-h-0 rounded-lg overflow-hidden border border-primary/20 bg-background/50 backdrop-blur flex items-center justify-center">
            <div className="text-center text-muted-foreground text-sm font-mono">
              Avatar Model Loading...
            </div>
          </div>

          {/* Conversation Panel - Right sidebar */}
          <div className="hidden md:flex flex-col gap-4 w-64 flex-shrink-0">
            <div className="p-5 rounded-lg bg-card/50 border border-primary/20 backdrop-blur overflow-hidden flex flex-col h-full">
              <h2 className="text-sm font-mono text-primary mb-3 flex-shrink-0">
                Chat
              </h2>
              <div className="flex-1 overflow-y-auto space-y-3 text-xs pr-2">
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                  <p className="text-secondary-foreground">
                    Welcome to the holographic AI interface. Ask me anything!
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-4 py-2 text-xs font-mono bg-gradient-to-r from-primary/20 to-chart-4/20 border border-primary/30 rounded-lg text-primary hover:from-primary/30 hover:to-chart-4/30 transition-colors flex-shrink-0"
            >
              Settings →
            </button>
          </div>
        </div>
      </div>

      {/* Control Menu */}
      <ControlMenu
        onSettingsOpen={() => setIsSettingsOpen(true)}
        onAvatarCustomizationOpen={() => setIsAvatarCustomizationOpen(true)}
        onMicToggle={() => {
          if (isStreaming) {
            stopStreaming();
          } else {
            startStreaming().catch((err) => console.error('[v0] Streaming error:', err));
          }
        }}
      />

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        llmModel={llmModel}
        onLlmModelChange={setLlmModel}
        voiceProvider={voiceProvider}
        onVoiceProviderChange={setVoiceProvider}
        speechSpeed={speechSpeed}
        onSpeechSpeedChange={setSpeechSpeed}
        customEndpoint={customEndpoint}
        onCustomEndpointChange={setCustomEndpoint}
        onVoicePromptChange={(blob) => {
          setVoicePrompt(blob);
          if (blob) updateVoicePrompt(blob);
        }}
        onRolePromptChange={(text) => {
          setRolePrompt(text);
          updateRolePrompt(text);
        }}
      />

      {/* Avatar Customization Panel */}
      <AvatarCustomizationPanel
        isOpen={isAvatarCustomizationOpen}
        onClose={() => setIsAvatarCustomizationOpen(false)}
        onModelChange={(modelId) => {
          console.log('[v0] Avatar model changed to:', modelId);
          setSelectedAvatarModel(modelId);
        }}
        onAppearanceChange={(settings) => {
          console.log('[v0] Avatar appearance updated:', settings);
        }}
        onAnimationChange={(settings) => {
          console.log('[v0] Avatar animation updated:', settings);
        }}
        onBehaviorChange={(settings) => {
          console.log('[v0] Avatar behavior updated:', settings);
        }}
      />
    </main>
  );
}
