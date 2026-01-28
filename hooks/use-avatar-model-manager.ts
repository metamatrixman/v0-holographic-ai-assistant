'use client';

import { useState, useCallback, useRef } from 'react';

export type AvatarModelProvider =
  | 'readyplayerme'
  | 'three-avatar'
  | 'mixamo'
  | 'custom';

export interface AvatarModelConfig {
  id: string;
  name: string;
  provider: AvatarModelProvider;
  modelUrl?: string;
  animationUrl?: string;
  metadata?: Record<string, any>;
}

export interface ModelLoadState {
  isLoading: boolean;
  progress: number;
  error: string | null;
  currentModel: AvatarModelConfig | null;
}

export function useAvatarModelManager() {
  const [loadState, setLoadState] = useState<ModelLoadState>({
    isLoading: false,
    progress: 0,
    error: null,
    currentModel: null,
  });

  const [loadedModels, setLoadedModels] = useState<Map<string, AvatarModelConfig>>(
    new Map()
  );

  const abortControllerRef = useRef<AbortController | null>(null);

  // Load model from URL with progress tracking
  const loadModel = useCallback(
    async (config: AvatarModelConfig) => {
      abortControllerRef.current = new AbortController();

      try {
        setLoadState((prev) => ({
          ...prev,
          isLoading: true,
          error: null,
          progress: 0,
        }));

        console.log('[v0] Loading avatar model:', config.name);

        // Simulate progressive loading if no URL provided
        if (!config.modelUrl) {
          // Procedural model generation
          for (let i = 0; i <= 100; i += 10) {
            if (abortControllerRef.current?.signal.aborted) break;

            setLoadState((prev) => ({
              ...prev,
              progress: i,
            }));

            await new Promise((resolve) =>
              setTimeout(resolve, 50)
            );
          }

          setLoadState((prev) => ({
            ...prev,
            isLoading: false,
            progress: 100,
            currentModel: config,
          }));

          setLoadedModels((prev) => new Map(prev).set(config.id, config));
          return config;
        }

        // Fetch external model
        const response = await fetch(config.modelUrl, {
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to load model: ${response.statusText}`);
        }

        const contentLength = response.headers.get('content-length');
        if (!contentLength) {
          throw new Error('Content length not available');
        }

        const total = parseInt(contentLength, 10);
        let loaded = 0;

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Response body not readable');
        }

        const chunks: Uint8Array[] = [];

        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          chunks.push(value);
          loaded += value.length;

          const progress = Math.round((loaded / total) * 100);
          setLoadState((prev) => ({
            ...prev,
            progress,
          }));
        }

        // Combine chunks into single buffer
        const buffer = new Uint8Array(loaded);
        let position = 0;
        for (const chunk of chunks) {
          buffer.set(chunk, position);
          position += chunk.length;
        }

        console.log('[v0] Model loaded successfully:', config.name);

        setLoadState((prev) => ({
          ...prev,
          isLoading: false,
          progress: 100,
          currentModel: config,
        }));

        setLoadedModels((prev) => new Map(prev).set(config.id, config));

        return config;
      } catch (err) {
        if (err instanceof Error) {
          if (err.name !== 'AbortError') {
            const errorMessage = err.message || 'Unknown error loading model';
            console.error('[v0] Model loading error:', errorMessage);

            setLoadState((prev) => ({
              ...prev,
              isLoading: false,
              error: errorMessage,
            }));
          }
        }
        throw err;
      }
    },
    []
  );

  // Cancel current model loading
  const cancelLoading = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setLoadState((prev) => ({
        ...prev,
        isLoading: false,
      }));
      console.log('[v0] Model loading cancelled');
    }
  }, []);

  // Switch between already loaded models
  const switchModel = useCallback((modelId: string) => {
    const model = loadedModels.get(modelId);
    if (model) {
      setLoadState((prev) => ({
        ...prev,
        currentModel: model,
        error: null,
      }));
      console.log('[v0] Switched to model:', modelId);
      return model;
    }
    return null;
  }, [loadedModels]);

  // Unload specific model
  const unloadModel = useCallback((modelId: string) => {
    setLoadedModels((prev) => {
      const newMap = new Map(prev);
      newMap.delete(modelId);
      return newMap;
    });

    if (loadState.currentModel?.id === modelId) {
      setLoadState((prev) => ({
        ...prev,
        currentModel: null,
      }));
    }

    console.log('[v0] Model unloaded:', modelId);
  }, [loadState.currentModel?.id]);

  // Clear all models
  const clearAllModels = useCallback(() => {
    setLoadedModels(new Map());
    setLoadState((prev) => ({
      ...prev,
      currentModel: null,
      error: null,
    }));
    console.log('[v0] All models cleared');
  }, []);

  // Get model by ID
  const getModel = useCallback((modelId: string) => {
    return loadedModels.get(modelId);
  }, [loadedModels]);

  // Get all loaded model IDs
  const getLoadedModelIds = useCallback(() => {
    return Array.from(loadedModels.keys());
  }, [loadedModels]);

  return {
    // State
    loadState,
    loadedModels: Array.from(loadedModels.values()),

    // Methods
    loadModel,
    cancelLoading,
    switchModel,
    unloadModel,
    clearAllModels,
    getModel,
    getLoadedModelIds,
  };
}
