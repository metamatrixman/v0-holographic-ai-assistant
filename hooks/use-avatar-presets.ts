'use client';

import { useState, useCallback } from 'react';

export interface AvatarPreset {
  id: string;
  name: string;
  description?: string;
  appearance: {
    scale: number;
    skinTone: string;
    headShape: string;
    eyeColor: string;
    hairStyle: string;
    outfit: string;
  };
  animation: {
    breathingIntensity: number;
    headTiltRange: number;
    eyeDartSpeed: number;
    idleAnimationIntensity: number;
    enableBlinking: boolean;
    enableHeadTracking: boolean;
  };
  behavior: {
    respiration: boolean;
    eyeMovement: boolean;
    headMovement: boolean;
    expressiveness: number;
  };
  modelId?: string;
  createdAt: Date;
  isDefault?: boolean;
}

const DEFAULT_PRESETS: AvatarPreset[] = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Formal and composed avatar for business interactions',
    appearance: {
      scale: 1,
      skinTone: 'medium',
      headShape: 'oval',
      eyeColor: 'brown',
      hairStyle: 'short',
      outfit: 'professional',
    },
    animation: {
      breathingIntensity: 0.3,
      headTiltRange: 0.15,
      eyeDartSpeed: 0.8,
      idleAnimationIntensity: 0.3,
      enableBlinking: true,
      enableHeadTracking: true,
    },
    behavior: {
      respiration: true,
      eyeMovement: true,
      headMovement: false,
      expressiveness: 0.5,
    },
    createdAt: new Date(),
    isDefault: false,
  },
  {
    id: 'friendly',
    name: 'Friendly',
    description: 'Warm and approachable avatar for casual interactions',
    appearance: {
      scale: 1,
      skinTone: 'light',
      headShape: 'round',
      eyeColor: 'blue',
      hairStyle: 'curly',
      outfit: 'casual',
    },
    animation: {
      breathingIntensity: 0.6,
      headTiltRange: 0.4,
      eyeDartSpeed: 1.2,
      idleAnimationIntensity: 0.6,
      enableBlinking: true,
      enableHeadTracking: true,
    },
    behavior: {
      respiration: true,
      eyeMovement: true,
      headMovement: true,
      expressiveness: 0.8,
    },
    createdAt: new Date(),
    isDefault: false,
  },
  {
    id: 'tech-savvy',
    name: 'Tech-Savvy',
    description: 'Modern futuristic avatar with cutting-edge style',
    appearance: {
      scale: 1.05,
      skinTone: 'olive',
      headShape: 'square',
      eyeColor: 'green',
      hairStyle: 'straight',
      outfit: 'futuristic',
    },
    animation: {
      breathingIntensity: 0.4,
      headTiltRange: 0.25,
      eyeDartSpeed: 1.5,
      idleAnimationIntensity: 0.5,
      enableBlinking: true,
      enableHeadTracking: true,
    },
    behavior: {
      respiration: true,
      eyeMovement: true,
      headMovement: true,
      expressiveness: 0.7,
    },
    createdAt: new Date(),
    isDefault: false,
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean and simple avatar with minimal animations',
    appearance: {
      scale: 0.95,
      skinTone: 'dark',
      headShape: 'heart',
      eyeColor: 'amber',
      hairStyle: 'long',
      outfit: 'minimal',
    },
    animation: {
      breathingIntensity: 0.2,
      headTiltRange: 0.1,
      eyeDartSpeed: 0.5,
      idleAnimationIntensity: 0.2,
      enableBlinking: true,
      enableHeadTracking: false,
    },
    behavior: {
      respiration: true,
      eyeMovement: false,
      headMovement: false,
      expressiveness: 0.3,
    },
    createdAt: new Date(),
    isDefault: false,
  },
];

export function useAvatarPresets() {
  const [presets, setPresets] = useState<AvatarPreset[]>(DEFAULT_PRESETS);
  const [currentPresetId, setCurrentPresetId] = useState<string | null>(null);

  // Get all presets
  const getAllPresets = useCallback(() => {
    return presets;
  }, [presets]);

  // Get preset by ID
  const getPreset = useCallback(
    (id: string) => {
      return presets.find((p) => p.id === id);
    },
    [presets]
  );

  // Save/Create preset
  const savePreset = useCallback((preset: Omit<AvatarPreset, 'createdAt'>) => {
    const newPreset: AvatarPreset = {
      ...preset,
      createdAt: new Date(),
    };

    setPresets((prev) => {
      const existingIndex = prev.findIndex((p) => p.id === preset.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newPreset;
        return updated;
      }
      return [...prev, newPreset];
    });

    console.log('[v0] Preset saved:', preset.id);
    return newPreset;
  }, []);

  // Delete preset
  const deletePreset = useCallback((id: string) => {
    // Prevent deleting default presets
    const preset = presets.find((p) => p.id === id);
    if (preset?.isDefault) {
      console.warn('[v0] Cannot delete default preset:', id);
      return false;
    }

    setPresets((prev) => prev.filter((p) => p.id !== id));

    if (currentPresetId === id) {
      setCurrentPresetId(null);
    }

    console.log('[v0] Preset deleted:', id);
    return true;
  }, [presets, currentPresetId]);

  // Apply preset
  const applyPreset = useCallback((id: string) => {
    const preset = presets.find((p) => p.id === id);
    if (preset) {
      setCurrentPresetId(id);
      console.log('[v0] Preset applied:', id);
      return preset;
    }
    return null;
  }, [presets]);

  // Export preset to JSON
  const exportPreset = useCallback((id: string) => {
    const preset = presets.find((p) => p.id === id);
    if (preset) {
      const json = JSON.stringify(preset, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `avatar-preset-${preset.id}.json`;
      link.click();
      URL.revokeObjectURL(url);
      console.log('[v0] Preset exported:', id);
      return true;
    }
    return false;
  }, [presets]);

  // Import preset from JSON
  const importPreset = useCallback(
    async (file: File): Promise<AvatarPreset | null> => {
      try {
        const text = await file.text();
        const preset = JSON.parse(text) as AvatarPreset;

        // Validate preset structure
        if (
          !preset.id ||
          !preset.name ||
          !preset.appearance ||
          !preset.animation ||
          !preset.behavior
        ) {
          throw new Error('Invalid preset format');
        }

        preset.createdAt = new Date(preset.createdAt || Date.now());
        savePreset(preset);

        console.log('[v0] Preset imported:', preset.id);
        return preset;
      } catch (err) {
        console.error('[v0] Failed to import preset:', err);
        return null;
      }
    },
    [savePreset]
  );

  // Get current preset
  const getCurrentPreset = useCallback(() => {
    if (currentPresetId) {
      return presets.find((p) => p.id === currentPresetId);
    }
    return null;
  }, [presets, currentPresetId]);

  // Reset to default presets
  const resetToDefaults = useCallback(() => {
    setPresets(DEFAULT_PRESETS);
    setCurrentPresetId(null);
    console.log('[v0] Presets reset to defaults');
  }, []);

  return {
    // State
    presets,
    currentPresetId,
    currentPreset: getCurrentPreset(),

    // Methods
    getAllPresets,
    getPreset,
    savePreset,
    deletePreset,
    applyPreset,
    exportPreset,
    importPreset,
    getCurrentPreset,
    resetToDefaults,
  };
}
