# Avatar Customization System Architecture

## Overview

The Avatar Customization System provides a comprehensive, scalable solution for integrating multiple open-source avatar models and extensive customization options. The system is built with flexibility in mind, allowing seamless addition of new models and customization features.

## Components

### 1. **Avatar Customization Panel** (`components/avatar-customization-panel.tsx`)

The main UI component that provides users with comprehensive avatar configuration options.

**Features:**
- **Model Selection**: Switch between different avatar providers (Ready Player Me, Three.js Procedural, Mixamo, Custom)
- **Appearance Settings**: Configure scale, skin tone, head shape, eye color, hair style, and outfit
- **Animation Settings**: Control breathing intensity, head tilt, eye dart speed, idle animations, blinking, and head tracking
- **Behavior Settings**: Manage respiration, eye movement, head movement, and expressiveness levels
- **Expandable Sections**: Collapsible sections for better organization and UX

**Key Props:**
```typescript
interface AvatarCustomizationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onModelChange?: (modelId: string) => void;
  onAppearanceChange?: (settings: AppearanceSettings) => void;
  onAnimationChange?: (settings: AnimationSettings) => void;
  onBehaviorChange?: (settings: BehaviorSettings) => void;
}
```

### 2. **Model Manager Hook** (`hooks/use-avatar-model-manager.ts`)

Handles loading, switching, and managing multiple avatar models with progress tracking.

**Key Functions:**
- `loadModel()`: Load a specific model with progress tracking
- `switchModel()`: Switch between already-loaded models
- `unloadModel()`: Remove a model from memory
- `cancelLoading()`: Cancel ongoing model load
- `clearAllModels()`: Remove all loaded models

**Usage Example:**
```typescript
const modelManager = useAvatarModelManager();

await modelManager.loadModel({
  id: 'readyplayerme-avatar',
  name: 'Ready Player Me Avatar',
  provider: 'readyplayerme',
  modelUrl: 'https://example.com/avatar.glb'
});

modelManager.switchModel('readyplayerme-avatar');
```

### 3. **Avatar Presets Hook** (`hooks/use-avatar-presets.ts`)

Manages preset configurations for quick avatar setup and switching.

**Built-in Presets:**
- **Professional**: Formal and composed avatar for business
- **Friendly**: Warm and approachable avatar for casual interactions
- **Tech-Savvy**: Modern futuristic avatar with cutting-edge style
- **Minimalist**: Clean and simple avatar with minimal animations

**Key Functions:**
- `savePreset()`: Create or update a preset
- `deletePreset()`: Remove a custom preset
- `applyPreset()`: Apply a preset configuration
- `exportPreset()`: Download preset as JSON
- `importPreset()`: Load preset from JSON file

**Usage Example:**
```typescript
const presets = useAvatarPresets();

// Apply a preset
const friendlyPreset = presets.applyPreset('friendly');

// Create custom preset
presets.savePreset({
  id: 'my-avatar',
  name: 'My Custom Avatar',
  appearance: { /* ... */ },
  animation: { /* ... */ },
  behavior: { /* ... */ }
});

// Export preset
presets.exportPreset('my-avatar');
```

### 4. **Model Loaders Utility** (`lib/model-loaders.ts`)

Provides factory-based model loading with support for multiple providers.

**Supported Providers:**
- **ReadyPlayerMe**: Load avatars from Ready Player Me service
- **ThreeAvatar**: Procedurally generated avatars using Three.js
- **Mixamo**: Load character models from Mixamo or similar sources
- **Custom**: Generic GLTF/GLB file loader

**Usage Example:**
```typescript
import { ModelLoaderFactory } from '@/lib/model-loaders';

// Load using factory
const model = await ModelLoaderFactory.loadModel(
  'readyplayerme',
  'https://example.com/avatar.glb',
  {
    onProgress: (progress) => console.log(`Loading: ${progress}%`),
    onError: (error) => console.error('Load failed:', error)
  }
);

// Direct loader usage
import { ReadyPlayerMeLoader } from '@/lib/model-loaders';

const model = await ReadyPlayerMeLoader.load(
  'https://example.com/avatar.glb'
);
```

## Data Structures

### AppearanceSettings
```typescript
interface AppearanceSettings {
  scale: number;           // 0.5 - 2.0
  skinTone: string;       // 'light', 'medium', 'dark', 'olive'
  headShape: string;      // 'round', 'square', 'oval', 'heart'
  eyeColor: string;       // 'blue', 'green', 'brown', 'amber'
  hairStyle: string;      // 'long', 'short', 'curly', 'straight'
  outfit: string;         // 'casual', 'professional', 'futuristic', 'minimal'
}
```

### AnimationSettings
```typescript
interface AnimationSettings {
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
interface BehaviorSettings {
  respiration: boolean;
  eyeMovement: boolean;
  headMovement: boolean;
  expressiveness: number;            // 0 - 1
}
```

## Integration Points

### With Avatar Scene Component
The customization panel integrates with the existing `AvatarScene` component:

```typescript
<AvatarCustomizationPanel
  isOpen={isAvatarCustomizationOpen}
  onClose={() => setIsAvatarCustomizationOpen(false)}
  onModelChange={(modelId) => {
    // Update avatar scene with new model
  }}
  onAppearanceChange={(settings) => {
    // Apply appearance settings to avatar
  }}
  onAnimationChange={(settings) => {
    // Update avatar animations
  }}
  onBehaviorChange={(settings) => {
    // Modify avatar behavior
  }}
/>
```

### With Control Menu
The Control Menu now includes an "Avatar" button that opens the customization panel:

```typescript
<ControlMenu
  onSettingsOpen={() => setIsSettingsOpen(true)}
  onAvatarCustomizationOpen={() => setIsAvatarCustomizationOpen(true)}
  onMicToggle={handleMicToggle}
/>
```

## Adding New Models

To add a new avatar model provider:

1. **Create a new Loader class** in `lib/model-loaders.ts`:
```typescript
export class YourNewLoader {
  static async load(
    source: any,
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    // Implementation
  }
}
```

2. **Update the factory**:
```typescript
static getLoader(provider: ModelProvider) {
  switch (provider) {
    case 'your-provider':
      return YourNewLoader;
    // ...
  }
}
```

3. **Add provider type**:
```typescript
export type ModelProvider =
  | 'readyplayerme'
  | 'three-avatar'
  | 'mixamo'
  | 'your-provider';  // Add here
```

4. **Add to Avatar Customization Panel**:
```typescript
const AVAILABLE_MODELS: AvatarModel[] = [
  // ... existing models
  {
    id: 'your-provider',
    name: 'Your Provider Name',
    provider: 'your-provider',
    description: 'Description of your avatars',
    isSelected: false,
  },
];
```

## Performance Considerations

### Model Loading
- Models are loaded asynchronously with progress tracking
- Supports cancellation of ongoing loads
- Multiple models can be pre-loaded and switched instantly

### Memory Management
- Individual models can be unloaded
- All models can be cleared at once
- Uses efficient model caching system

### Animation Processing
- Animation mixers are created on-demand
- Only active animations are processed
- Supports animation blending and transitions

## Styling

All colors use semantic design tokens from the design system:
- `primary`: Primary accent color
- `secondary`: Secondary background color
- `card`: Card container background
- `foreground`: Text color
- `border`: Border color
- `muted-foreground`: Muted text

Colors automatically theme based on the application's current theme.

## Future Enhancements

1. **Real-time Avatar Morphing**: Smooth transitions between different configurations
2. **Voice Integration**: Sync avatar animations with voice input
3. **Facial Recognition**: Automatic avatar generation from photos
4. **Animation Library**: Extensible animation system with custom animations
5. **Collaborative Avatars**: Multi-user avatar system with networking
6. **Performance Optimization**: WebGL worker threads for heavy computations
7. **Mobile Support**: Touch-optimized UI for mobile devices

## Testing

To test the avatar customization system:

1. Click the Avatar button in the control menu
2. Switch between different models
3. Adjust appearance settings and observe changes
4. Modify animation parameters
5. Toggle behavior options
6. Export and import presets

## Troubleshooting

### Models not loading
- Check browser console for specific error messages
- Verify model URLs are accessible
- Ensure CORS headers are properly configured

### Animations stuttering
- Check browser performance monitor
- Reduce animation intensity values
- Disable unnecessary animations

### Memory issues with multiple models
- Unload unused models
- Clear all models and reload as needed
- Monitor browser memory usage

## Related Documentation

- [Avatar Scene Component](./AVATAR_SCENE.md)
- [Design System](./DESIGN_SYSTEM.md)
- [Settings Panel](./SETTINGS_PANEL.md)
