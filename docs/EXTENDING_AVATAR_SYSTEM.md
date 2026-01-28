# Extending the Avatar Customization System

This guide shows how to extend the avatar customization system with new providers, features, and integrations.

## Adding a New Model Provider

### Step 1: Create the Loader Class

Create a new loader in `/lib/model-loaders.ts`:

```typescript
/**
 * CharacterCreator Model Loader
 * Loads avatars from the CharacterCreator service
 */
export class CharacterCreatorLoader {
  static async load(
    characterId: string,
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      const apiUrl = `https://api.charactercreator.com/v1/characters/${characterId}/model.glb`;

      loader.load(
        apiUrl,
        (gltf) => {
          // Process and apply character-specific materials
          gltf.scene.traverse((node) => {
            if ((node as THREE.Mesh).isMesh) {
              const mesh = node as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
            }
          });

          const model: LoadedModel = {
            scene: gltf.scene,
            animations: gltf.animations,
          };

          if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            model.mixer = mixer;
          }

          resolve(model);
        },
        (progress) => {
          const percent = (progress.loaded / progress.total) * 100;
          options.onProgress?.(percent);
        },
        (error) => {
          const err = new Error(`Failed to load CharacterCreator avatar: ${error.message}`);
          options.onError?.(err);
          reject(err);
        }
      );
    });
  }
}
```

### Step 2: Update the ModelLoaderFactory

Modify the factory in `/lib/model-loaders.ts`:

```typescript
export type ModelProvider =
  | 'readyplayerme'
  | 'three-avatar'
  | 'mixamo'
  | 'custom'
  | 'charactercreator';  // Add new provider

export class ModelLoaderFactory {
  static getLoader(provider: ModelProvider) {
    switch (provider) {
      case 'readyplayerme':
        return ReadyPlayerMeLoader;
      case 'three-avatar':
        return ThreeAvatarLoader;
      case 'mixamo':
        return MixamoLoader;
      case 'custom':
        return CustomGLTFLoader;
      case 'charactercreator':  // Add case
        return CharacterCreatorLoader;
      default:
        throw new Error(`Unknown model provider: ${provider}`);
    }
  }
}
```

### Step 3: Add to Avatar Customization Panel

Update `/components/avatar-customization-panel.tsx`:

```typescript
const AVAILABLE_MODELS: AvatarModel[] = [
  // ... existing models
  {
    id: 'charactercreator',
    name: 'Character Creator',
    provider: 'charactercreator',
    description: 'High-quality customizable character models',
    isSelected: false,
  },
];
```

### Step 4: Handle Provider-Specific Configuration

```typescript
interface AvatarCustomizationPanelProps {
  // ... existing props
  onProviderConfigOpen?: (provider: string) => void;
}

// In the component:
{model.provider === 'charactercreator' && (
  <button
    onClick={() => onProviderConfigOpen?.('charactercreator')}
    className="text-xs text-primary hover:underline mt-2"
  >
    Configure Character Creator Settings →
  </button>
)}
```

## Adding Custom Appearance Options

### Step 1: Extend AppearanceSettings

Create a new interface in `/components/avatar-customization-panel.tsx`:

```typescript
interface ExtendedAppearanceSettings extends AppearanceSettings {
  glasses?: string;
  facialHair?: string;
  bodyType?: string;
  skinTexture?: string;
  accessories?: string[];
}
```

### Step 2: Add UI Controls

```typescript
const GLASSES_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'sunglasses', label: 'Sunglasses' },
  { value: 'reading', label: 'Reading Glasses' },
  { value: 'aviator', label: 'Aviator' },
];

// In the Appearance section:
<div>
  <label className="text-xs font-semibold text-secondary-foreground block mb-2">
    Glasses
  </label>
  <div className="grid grid-cols-2 gap-2">
    {GLASSES_OPTIONS.map((option) => (
      <button
        key={option.value}
        onClick={() => handleAppearanceChange('glasses', option.value)}
        className={...}
      >
        {option.label}
      </button>
    ))}
  </div>
</div>
```

### Step 3: Handle Custom Appearance in Avatar Scene

```typescript
// In avatar-scene.tsx or a custom hook
const applyCustomAppearance = (settings: ExtendedAppearanceSettings) => {
  if (avatarRef.current) {
    // Apply glasses
    if (settings.glasses && settings.glasses !== 'none') {
      loadAccessory('glasses', settings.glasses);
    }

    // Apply facial hair
    if (settings.facialHair) {
      applyFacialHair(settings.facialHair);
    }

    // Apply body type
    if (settings.bodyType) {
      adjustBodyShape(settings.bodyType);
    }
  }
};
```

## Adding Custom Animation Profiles

### Step 1: Create Animation Profile System

Create `/lib/animation-profiles.ts`:

```typescript
export interface AnimationProfile {
  id: string;
  name: string;
  description?: string;
  settings: AnimationSettings;
  category: 'professional' | 'casual' | 'energetic' | 'subtle';
}

export const ANIMATION_PROFILES: AnimationProfile[] = [
  {
    id: 'presentation',
    name: 'Presentation Mode',
    description: 'Formal animations for presentations and speeches',
    settings: {
      breathingIntensity: 0.2,
      headTiltRange: 0.15,
      eyeDartSpeed: 0.6,
      idleAnimationIntensity: 0.2,
      enableBlinking: true,
      enableHeadTracking: false,
    },
    category: 'professional',
  },
  {
    id: 'engaging',
    name: 'Engaging Conversation',
    description: 'Animated movements for engaging conversations',
    settings: {
      breathingIntensity: 0.7,
      headTiltRange: 0.5,
      eyeDartSpeed: 1.5,
      idleAnimationIntensity: 0.7,
      enableBlinking: true,
      enableHeadTracking: true,
    },
    category: 'energetic',
  },
  // Add more profiles
];

export function getAnimationProfile(id: string): AnimationProfile | undefined {
  return ANIMATION_PROFILES.find(p => p.id === id);
}
```

### Step 2: Add Profile Selection to UI

```typescript
<div>
  <label className="text-sm font-semibold text-primary mb-3 block">
    Animation Profiles
  </label>
  <div className="grid grid-cols-2 gap-2">
    {ANIMATION_PROFILES.map((profile) => (
      <button
        key={profile.id}
        onClick={() => {
          const profile = getAnimationProfile(profile.id);
          if (profile) {
            setAnimation(profile.settings);
            onAnimationChange?.(profile.settings);
          }
        }}
        className={...}
      >
        <div className="text-xs">
          <p className="font-semibold">{profile.name}</p>
          <p className="text-muted-foreground">{profile.description}</p>
        </div>
      </button>
    ))}
  </div>
</div>
```

## Adding Real-time Voice Sync

### Step 1: Create Voice Sync Hook

Create `/hooks/use-avatar-voice-sync.ts`:

```typescript
export function useAvatarVoiceSync() {
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    const context = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;

    setAudioContext(context);
    analyserRef.current = analyser;

    return () => {
      context.close();
    };
  }, []);

  const syncAvatarToVoice = useCallback(
    (audioSource: MediaStreamAudioSourceNode) => {
      if (!analyserRef.current) return;

      audioSource.connect(analyserRef.current);

      const dataArray = new Uint8Array(
        analyserRef.current.frequencyBinCount
      );

      const animate = () => {
        analyserRef.current?.getByteFrequencyData(dataArray);

        // Calculate average frequency
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        const normalized = average / 255;

        // Sync avatar mouth and movements
        // Apply to avatar based on frequency
        console.log('[v0] Voice frequency:', normalized);

        requestAnimationFrame(animate);
      };

      animate();
    },
    []
  );

  return { audioContext, syncAvatarToVoice };
}
```

### Step 2: Integrate with Avatar Scene

```typescript
const { syncAvatarToVoice } = useAvatarVoiceSync();

const handleAudioStream = (stream: MediaStream) => {
  if (audioContextRef.current) {
    const source = audioContextRef.current.createMediaStreamSource(stream);
    syncAvatarToVoice(source);
  }
};
```

## Adding Facial Expression System

### Step 1: Create Expression Manager

Create `/lib/avatar-expressions.ts`:

```typescript
export type AvatarExpression = 'neutral' | 'happy' | 'sad' | 'surprised' | 'angry';

export interface ExpressionConfig {
  expression: AvatarExpression;
  intensity: number; // 0-1
  duration: number;  // ms
}

export class AvatarExpressionManager {
  private currentExpression: AvatarExpression = 'neutral';
  private expressionMixer: THREE.AnimationMixer | null = null;

  setExpression(config: ExpressionConfig) {
    this.currentExpression = config.expression;

    // Apply morph targets or bone animations
    console.log(`[v0] Setting expression: ${config.expression} (${config.intensity})`);

    // Blend out after duration
    if (config.duration > 0) {
      setTimeout(() => {
        this.setExpression({
          expression: 'neutral',
          intensity: 1,
          duration: 0,
        });
      }, config.duration);
    }
  }

  getCurrentExpression(): AvatarExpression {
    return this.currentExpression;
  }
}
```

### Step 2: Integrate Expression System

```typescript
const expressionManager = new AvatarExpressionManager();

// Trigger expressions based on AI sentiment
const handleAISentiment = (sentiment: string) => {
  const expressionMap: Record<string, AvatarExpression> = {
    happy: 'happy',
    sad: 'sad',
    neutral: 'neutral',
    excited: 'surprised',
    angry: 'angry',
  };

  expressionManager.setExpression({
    expression: expressionMap[sentiment] || 'neutral',
    intensity: 0.8,
    duration: 2000,
  });
};
```

## Adding Backend Integration

### Step 1: Create API Service

Create `/lib/avatar-api.ts`:

```typescript
export class AvatarAPIService {
  private baseUrl: string;

  constructor(baseUrl: string = '/api/avatars') {
    this.baseUrl = baseUrl;
  }

  async savePreset(userId: string, preset: AvatarPreset) {
    const response = await fetch(`${this.baseUrl}/presets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, preset }),
    });

    if (!response.ok) {
      throw new Error('Failed to save preset');
    }

    return response.json();
  }

  async loadPreset(userId: string, presetId: string) {
    const response = await fetch(
      `${this.baseUrl}/presets/${userId}/${presetId}`
    );

    if (!response.ok) {
      throw new Error('Failed to load preset');
    }

    return response.json();
  }

  async listPresets(userId: string) {
    const response = await fetch(`${this.baseUrl}/presets/${userId}`);

    if (!response.ok) {
      throw new Error('Failed to load presets');
    }

    return response.json();
  }

  async deletePreset(userId: string, presetId: string) {
    const response = await fetch(
      `${this.baseUrl}/presets/${userId}/${presetId}`,
      { method: 'DELETE' }
    );

    if (!response.ok) {
      throw new Error('Failed to delete preset');
    }

    return response.json();
  }
}
```

### Step 2: Use with Presets Hook

```typescript
const apiService = new AvatarAPIService();

const handleSavePreset = async (userId: string, preset: AvatarPreset) => {
  try {
    await apiService.savePreset(userId, preset);
    console.log('[v0] Preset saved to server');
  } catch (error) {
    console.error('[v0] Failed to save preset:', error);
  }
};
```

## Testing Custom Extensions

### Unit Test Example

```typescript
import { ModelLoaderFactory } from '@/lib/model-loaders';

describe('Custom Model Provider', () => {
  it('should load custom GLTF model', async () => {
    const model = await ModelLoaderFactory.loadModel(
      'custom',
      'test-avatar.glb'
    );

    expect(model.scene).toBeDefined();
    expect(model.scene.children.length).toBeGreaterThan(0);
  });

  it('should track loading progress', async () => {
    const progressUpdates: number[] = [];

    await ModelLoaderFactory.loadModel('custom', 'test-avatar.glb', {
      onProgress: (progress) => progressUpdates.push(progress),
    });

    expect(progressUpdates.length).toBeGreaterThan(0);
    expect(progressUpdates[progressUpdates.length - 1]).toBe(100);
  });
});
```

## Performance Optimization

### Implement Lazy Loading

```typescript
const LazyAvatarCustomization = React.lazy(
  () => import('@/components/avatar-customization-panel')
);

// In main component:
<Suspense fallback={<LoadingSpinner />}>
  <LazyAvatarCustomization isOpen={isOpen} onClose={onClose} />
</Suspense>
```

### Memoize Components

```typescript
export const AvatarCustomizationPanel = React.memo(
  function AvatarCustomizationPanel(props: AvatarCustomizationPanelProps) {
    // Component implementation
  }
);
```

## Best Practices

1. **Maintain Type Safety**: Use TypeScript interfaces for all data structures
2. **Error Handling**: Always implement proper error handling and user feedback
3. **Performance**: Monitor bundle size and load times for custom features
4. **Documentation**: Document custom extensions with examples
5. **Testing**: Write unit tests for custom loaders and hooks
6. **Backward Compatibility**: Ensure new features don't break existing functionality
7. **Accessibility**: Maintain WCAG compliance in custom UI components

## Examples Repository

For complete working examples of extensions, see the `/examples` directory in the project repository.
