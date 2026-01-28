# Avatar Customization System - Integration Guide

## Quick Start

The Avatar Customization System is now fully integrated into your holographic AI assistant. Here's how to get started:

### 1. Access Avatar Customization
Click the **Avatar** button (smiley face icon) in the control menu at the bottom right of the interface.

### 2. Select a Model Provider
The system supports four avatar model providers:
- **Ready Player Me**: Professional avatar creation service
- **Three.js Procedural**: Generated avatars using Three.js primitives
- **Mixamo Models**: Pre-built rigged character models
- **Custom GLTF/GLB**: Upload your own avatar models

### 3. Customize Appearance
Adjust the following appearance properties:
- **Scale**: Avatar size (0.5x to 2.0x)
- **Skin Tone**: Light, Medium, Dark, or Olive
- **Head Shape**: Round, Square, Oval, or Heart
- **Eye Color**: Blue, Green, Brown, or Amber
- **Hair Style**: Long, Short, Curly, or Straight
- **Outfit**: Casual, Professional, Futuristic, or Minimal

### 4. Configure Animations
Fine-tune animation behavior:
- **Breathing Intensity**: How pronounced breathing motions are
- **Head Tilt Range**: How much the head tilts during interactions
- **Eye Dart Speed**: Speed of eye movements
- **Idle Animation Intensity**: Overall movement during idle state
- **Enable Blinking**: Toggle automatic eye blinking
- **Enable Head Tracking**: Allow head to track during conversation

### 5. Set Behavior
Control avatar personality through behavior settings:
- **Respiration**: Enable/disable breathing animation
- **Eye Movement**: Toggle eye movements
- **Head Movement**: Toggle head movements
- **Expressiveness**: Overall emotional expression level (0-100%)

## Architecture Overview

### Component Hierarchy
```
AvatarCustomizationPanel (UI)
├── Model Selection Section
├── Appearance Settings Section
├── Animation Settings Section
└── Behavior Settings Section

Main App Page
├── ControlMenu → triggers panel
├── AvatarScene → displays model
└── AvatarCustomizationPanel → configures
```

### Data Flow
```
User Interaction
       ↓
AvatarCustomizationPanel (handles UI state)
       ↓
Callback Functions (onModelChange, onAppearanceChange, etc.)
       ↓
Page Component State Updates
       ↓
AvatarScene Component (renders avatar with new settings)
```

## File Structure

```
/components/
  ├── avatar-customization-panel.tsx     # Main UI component
  ├── avatar-scene.tsx                   # Avatar display
  ├── control-menu.tsx                   # Menu with Avatar button
  └── settings-panel.tsx                 # Advanced settings

/hooks/
  ├── use-avatar-model-manager.ts        # Model loading/switching
  ├── use-avatar-presets.ts              # Preset management
  └── use-ai-assistant.ts                # Existing AI hook

/lib/
  ├── model-loaders.ts                   # Model loading utilities
  └── utils.ts                           # Existing utilities

/docs/
  ├── AVATAR_CUSTOMIZATION.md            # System architecture
  └── AVATAR_INTEGRATION_GUIDE.md        # This file

/app/
  └── page.tsx                           # Main application
```

## Key Features

### 1. Multiple Model Providers
Support for loading avatars from various sources:
- Direct GLTF/GLB URL loading
- Ready Player Me avatars
- Mixamo character models
- Procedurally generated Three.js avatars

### 2. Preset System
Pre-configured avatar templates:
- **Professional**: For business interactions
- **Friendly**: For casual conversations
- **Tech-Savvy**: Modern futuristic style
- **Minimalist**: Simple and clean design
- **Custom**: User-created presets

### 3. Export/Import
Save and share avatar configurations:
- Export current preset as JSON
- Import previously saved presets
- Share configurations with others

### 4. Real-time Updates
Changes apply instantly to the avatar without requiring restart or reload.

## Using Model Manager Hook

```typescript
import { useAvatarModelManager } from '@/hooks/use-avatar-model-manager';

function MyComponent() {
  const modelManager = useAvatarModelManager();

  const handleLoadModel = async () => {
    try {
      await modelManager.loadModel({
        id: 'my-avatar',
        name: 'My Avatar',
        provider: 'readyplayerme',
        modelUrl: 'https://example.com/avatar.glb'
      });
    } catch (error) {
      console.error('Failed to load model:', error);
    }
  };

  return (
    <div>
      <button onClick={handleLoadModel}>Load Avatar</button>
      <p>Loading: {modelManager.loadState.progress}%</p>
    </div>
  );
}
```

## Using Avatar Presets Hook

```typescript
import { useAvatarPresets } from '@/hooks/use-avatar-presets';

function PresetSelector() {
  const presets = useAvatarPresets();

  const handleApplyPreset = (presetId: string) => {
    const preset = presets.applyPreset(presetId);
    console.log('Applied preset:', preset);
  };

  const handleExportPreset = (presetId: string) => {
    presets.exportPreset(presetId);
  };

  return (
    <div>
      {presets.presets.map(preset => (
        <button
          key={preset.id}
          onClick={() => handleApplyPreset(preset.id)}
        >
          {preset.name}
        </button>
      ))}
    </div>
  );
}
```

## Using Model Loaders

```typescript
import { ModelLoaderFactory } from '@/lib/model-loaders';

async function loadCustomAvatar() {
  try {
    const model = await ModelLoaderFactory.loadModel(
      'custom',
      'https://example.com/my-avatar.glb',
      {
        onProgress: (progress) => {
          console.log(`Loading: ${progress}%`);
        },
        onError: (error) => {
          console.error('Failed to load:', error);
        }
      }
    );
    // Use loaded model
  } catch (error) {
    console.error('Loading failed:', error);
  }
}
```

## Integration with Existing Components

### Avatar Scene Component
The `AvatarScene` component displays the selected avatar. Update it to react to customization changes:

```typescript
const handleAvatarCustomizationChange = useCallback(
  (settings: AppearanceSettings) => {
    // Apply settings to avatar in scene
    if (avatarSceneRef.current) {
      // Update avatar appearance
      avatarSceneRef.current.applyAppearance(settings);
    }
  },
  []
);
```

### Control Menu Component
The `ControlMenu` now includes an Avatar button that triggers the customization panel:

```typescript
<ControlMenu
  onSettingsOpen={() => setIsSettingsOpen(true)}
  onAvatarCustomizationOpen={() => setIsAvatarCustomizationOpen(true)}
  onMicToggle={handleMicToggle}
/>
```

## Styling and Theme

All components use semantic design tokens:
- Primary colors for emphasis
- Secondary colors for backgrounds
- Proper contrast for accessibility
- Responsive design for all screen sizes

Color palette is automatically applied from `app/globals.css` design tokens.

## Performance Tips

1. **Pre-load Models**: Load models in the background before switching
2. **Lazy Load Animations**: Only load animations when needed
3. **Debounce Updates**: Debounce rapid customization changes
4. **Memory Management**: Unload unused models to free memory
5. **Optimize Geometry**: Use appropriate polygon counts for models

## Troubleshooting

### Avatar not updating
1. Verify the `onModelChange` callback is implemented
2. Check browser console for errors
3. Ensure model URL is accessible

### Slow loading
1. Check network request timing
2. Reduce model complexity
3. Enable browser caching

### Memory issues
1. Unload unused models
2. Clear model manager state
3. Check for memory leaks in component

## Advanced Customization

### Adding New Preset
```typescript
const customPreset = presets.savePreset({
  id: 'my-custom',
  name: 'My Custom Avatar',
  description: 'My personalized avatar',
  appearance: { /* ... */ },
  animation: { /* ... */ },
  behavior: { /* ... */ }
});
```

### Adding New Model Provider
1. Create loader class in `/lib/model-loaders.ts`
2. Update `ModelLoaderFactory`
3. Add to `ModelProvider` type
4. Update `AVAILABLE_MODELS` in panel

### Extending Appearance Settings
```typescript
interface AppearanceSettings {
  // ... existing
  glasses?: string;
  facialHair?: string;
  bodyType?: string;
}
```

## Next Steps

1. **Customize the default presets** to match your brand
2. **Connect to a backend API** to save user preferences
3. **Add voice integration** to sync avatar animations with speech
4. **Implement avatar marketplace** for user-shared models
5. **Add face detection** for automatic avatar generation

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the architecture documentation
3. Inspect browser console for specific errors
4. Check component prop types for correct usage
