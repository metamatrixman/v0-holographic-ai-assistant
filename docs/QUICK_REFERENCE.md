# Avatar Customization System - Quick Reference Card

## Component Imports

```typescript
import { AvatarCustomizationPanel } from '@/components/avatar-customization-panel';
import { useAvatarModelManager } from '@/hooks/use-avatar-model-manager';
import { useAvatarPresets } from '@/hooks/use-avatar-presets';
import { ModelLoaderFactory } from '@/lib/model-loaders';
```

## Quick Component Usage

```typescript
<AvatarCustomizationPanel
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  onModelChange={(modelId) => console.log(modelId)}
  onAppearanceChange={(settings) => console.log(settings)}
  onAnimationChange={(settings) => console.log(settings)}
  onBehaviorChange={(settings) => console.log(settings)}
/>
```

## Model Manager Quick Start

```typescript
const mgr = useAvatarModelManager();

// Load a model
await mgr.loadModel({
  id: 'avatar1',
  name: 'Avatar 1',
  provider: 'three-avatar',
  modelUrl: 'https://example.com/model.glb'
});

// Track progress
console.log(mgr.loadState.progress);
console.log(mgr.loadState.isLoading);

// Switch models
mgr.switchModel('avatar1');

// Cleanup
mgr.unloadModel('avatar1');
mgr.clearAllModels();
```

## Presets Quick Start

```typescript
const presets = useAvatarPresets();

// Apply built-in preset
presets.applyPreset('friendly');

// Create custom preset
presets.savePreset({
  id: 'my-preset',
  name: 'My Avatar',
  appearance: { scale: 1, skinTone: 'medium', /* ... */ },
  animation: { breathingIntensity: 0.5, /* ... */ },
  behavior: { respiration: true, /* ... */ }
});

// Export/Import
presets.exportPreset('my-preset');
await presets.importPreset(file);

// Get all
presets.getAllPresets();
presets.getPreset('my-preset');
```

## Model Loaders Quick Start

```typescript
import { ModelLoaderFactory, ReadyPlayerMeLoader } from '@/lib/model-loaders';

// Using factory
const model = await ModelLoaderFactory.loadModel(
  'readyplayerme',
  'https://example.com/avatar.glb',
  {
    onProgress: (p) => console.log(`${p}%`),
    onError: (e) => console.error(e)
  }
);

// Direct loader
const model = await ReadyPlayerMeLoader.load('url', options);
```

## Interface Quick Reference

### AppearanceSettings
```typescript
{
  scale: number;              // 0.5 - 2.0
  skinTone: string;          // 'light'|'medium'|'dark'|'olive'
  headShape: string;         // 'round'|'square'|'oval'|'heart'
  eyeColor: string;          // 'blue'|'green'|'brown'|'amber'
  hairStyle: string;         // 'long'|'short'|'curly'|'straight'
  outfit: string;            // 'casual'|'professional'|'futuristic'|'minimal'
}
```

### AnimationSettings
```typescript
{
  breathingIntensity: number;        // 0 - 1
  headTiltRange: number;             // 0 - 1
  eyeDartSpeed: number;              // 0.5 - 2.0
  idleAnimationIntensity: number;    // 0 - 1
  enableBlinking: boolean;
  enableHeadTracking: boolean;
}
```

### BehaviorSettings
```typescript
{
  respiration: boolean;
  eyeMovement: boolean;
  headMovement: boolean;
  expressiveness: number;            // 0 - 1
}
```

## Available Model Providers

| Provider | ID | Description |
|----------|----|----|
| Ready Player Me | `'readyplayerme'` | Professional avatars |
| Three.js Procedural | `'three-avatar'` | Generated avatars |
| Mixamo | `'mixamo'` | Rigged character models |
| Custom GLTF | `'custom'` | User-uploaded models |

## Built-in Presets

| Preset | ID | Use Case |
|--------|----|----|
| Professional | `'professional'` | Business interactions |
| Friendly | `'friendly'` | Casual conversations |
| Tech-Savvy | `'tech-savvy'` | Modern interactions |
| Minimalist | `'minimalist'` | Simple/clean style |

## State Properties

### loadState (Model Manager)
```typescript
{
  isLoading: boolean;
  progress: number;           // 0-100
  error: string | null;
  currentModel: AvatarModelConfig | null;
}
```

### Presets Hook
```typescript
{
  presets: AvatarPreset[];
  currentPresetId: string | null;
  currentPreset: AvatarPreset | null;
}
```

## Common Patterns

### Loading Model with Error Handling
```typescript
const mgr = useAvatarModelManager();

try {
  await mgr.loadModel({
    id: 'avatar',
    name: 'My Avatar',
    provider: 'readyplayerme',
    modelUrl: 'https://example.com/avatar.glb'
  });
} catch (error) {
  console.error('Failed to load:', error);
}
```

### Creating Custom Preset
```typescript
const newPreset = presets.savePreset({
  id: 'custom-' + Date.now(),
  name: 'Custom Avatar',
  appearance: {
    scale: 1,
    skinTone: 'medium',
    headShape: 'round',
    eyeColor: 'blue',
    hairStyle: 'long',
    outfit: 'casual'
  },
  animation: {
    breathingIntensity: 0.5,
    headTiltRange: 0.3,
    eyeDartSpeed: 1,
    idleAnimationIntensity: 0.5,
    enableBlinking: true,
    enableHeadTracking: true
  },
  behavior: {
    respiration: true,
    eyeMovement: true,
    headMovement: true,
    expressiveness: 0.7
  }
});
```

### Switching Between Models
```typescript
const mgr = useAvatarModelManager();

// Pre-load multiple models
await mgr.loadModel(model1Config);
await mgr.loadModel(model2Config);

// Switch instantly
mgr.switchModel(model1Config.id);
mgr.switchModel(model2Config.id);
```

## File Locations

| File | Location | Purpose |
|------|----------|---------|
| Panel Component | `/components/avatar-customization-panel.tsx` | UI |
| Model Manager | `/hooks/use-avatar-model-manager.ts` | Model loading |
| Presets Hook | `/hooks/use-avatar-presets.ts` | Preset management |
| Model Loaders | `/lib/model-loaders.ts` | Loading utilities |

## Documentation Links

- **Architecture**: `/docs/AVATAR_CUSTOMIZATION.md`
- **Integration**: `/docs/AVATAR_INTEGRATION_GUIDE.md`
- **Extensions**: `/docs/EXTENDING_AVATAR_SYSTEM.md`
- **Summary**: `/docs/IMPLEMENTATION_SUMMARY.md`
- **This File**: `/docs/QUICK_REFERENCE.md`

## Keyboard Shortcuts

| Action | Key | Component |
|--------|-----|-----------|
| Close Panel | `Esc` | Panel header (X button) |
| Collapse Section | `Click` | Section header |
| Apply Preset | `Click` | Preset button |
| Export Preset | `Click` | Export button |

## Debugging

### Check Model Loading Status
```typescript
const mgr = useAvatarModelManager();
console.log('[v0] Loading:', mgr.loadState.isLoading);
console.log('[v0] Progress:', mgr.loadState.progress);
console.log('[v0] Error:', mgr.loadState.error);
```

### Monitor Preset Changes
```typescript
const presets = useAvatarPresets();
console.log('[v0] All presets:', presets.presets);
console.log('[v0] Current:', presets.currentPreset?.name);
```

### Verify Model Provider
```typescript
const mgr = useAvatarModelManager();
console.log('[v0] Current model:', mgr.loadState.currentModel?.provider);
```

## Tips & Tricks

1. **Pre-load Popular Models**: Load frequently-used models in background
2. **Cache Settings**: Store customization settings in localStorage
3. **Export User Presets**: Let users download their configurations
4. **A/B Testing**: Use different presets for A/B testing
5. **Preset Categories**: Organize presets by use case (professional, casual, etc.)
6. **Progress UX**: Show progress bar during large model loads
7. **Quick Switch**: Add keyboard shortcuts for preset switching
8. **Mobile Optimization**: Simplify controls for mobile devices

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Model not loading | Check URL accessibility, browser console for errors |
| Slow loading | Reduce model complexity or use cdn |
| Memory issue | Unload unused models with `unloadModel()` |
| Preset not saving | Check `savePreset()` return value |
| Animation stuttering | Reduce animation intensity values |
| Controls not responding | Verify panel `isOpen` prop is `true` |

## Performance Guidelines

- Keep model file sizes < 10MB
- Use LOD (Level of Detail) for large models
- Lazy load models on demand
- Cache frequently used presets
- Limit simultaneous model loads
- Monitor memory usage
- Profile with DevTools

## Version Info

- **System Version**: 1.0
- **Last Updated**: 2026-01-28
- **Dependencies**: Three.js, Framer Motion, Lucide React
- **Browser Support**: Modern browsers with WebGL support
