'use client';

import { useState } from 'react';
import { ChevronDown, Plus, Download, Upload, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AvatarModel {
  id: string;
  name: string;
  provider: 'readyplayerme' | 'three-avatar' | 'mixamo' | 'custom';
  description: string;
  isSelected: boolean;
}

interface AppearanceSettings {
  scale: number;
  skinTone: string;
  headShape: string;
  eyeColor: string;
  hairStyle: string;
  outfit: string;
}

interface AnimationSettings {
  breathingIntensity: number;
  headTiltRange: number;
  eyeDartSpeed: number;
  idleAnimationIntensity: number;
  enableBlinking: boolean;
  enableHeadTracking: boolean;
}

interface BehaviorSettings {
  respiration: boolean;
  eyeMovement: boolean;
  headMovement: boolean;
  expressiveness: number;
}

const AVAILABLE_MODELS: AvatarModel[] = [
  {
    id: 'readyplayerme',
    name: 'Ready Player Me',
    provider: 'readyplayerme',
    description: 'Customizable 3D avatars with extensive personalization',
    isSelected: true,
  },
  {
    id: 'three-avatar',
    name: 'Three.js Procedural',
    provider: 'three-avatar',
    description: 'Procedurally generated avatars using Three.js',
    isSelected: false,
  },
  {
    id: 'mixamo',
    name: 'Mixamo Models',
    provider: 'mixamo',
    description: 'Pre-built character models with rigged animations',
    isSelected: false,
  },
  {
    id: 'custom-gltf',
    name: 'Custom GLTF/GLB',
    provider: 'custom',
    description: 'Upload your own GLTF or GLB avatar models',
    isSelected: false,
  },
];

const SKIN_TONES = [
  { value: 'light', label: 'Light' },
  { value: 'medium', label: 'Medium' },
  { value: 'dark', label: 'Dark' },
  { value: 'olive', label: 'Olive' },
];

const HEAD_SHAPES = [
  { value: 'round', label: 'Round' },
  { value: 'square', label: 'Square' },
  { value: 'oval', label: 'Oval' },
  { value: 'heart', label: 'Heart' },
];

const EYE_COLORS = [
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'brown', label: 'Brown' },
  { value: 'amber', label: 'Amber' },
];

const HAIR_STYLES = [
  { value: 'long', label: 'Long' },
  { value: 'short', label: 'Short' },
  { value: 'curly', label: 'Curly' },
  { value: 'straight', label: 'Straight' },
];

const OUTFIT_STYLES = [
  { value: 'casual', label: 'Casual' },
  { value: 'professional', label: 'Professional' },
  { value: 'futuristic', label: 'Futuristic' },
  { value: 'minimal', label: 'Minimal' },
];

export interface AvatarCustomizationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onModelChange?: (modelId: string) => void;
  onAppearanceChange?: (settings: AppearanceSettings) => void;
  onAnimationChange?: (settings: AnimationSettings) => void;
  onBehaviorChange?: (settings: BehaviorSettings) => void;
}

export function AvatarCustomizationPanel({
  isOpen,
  onClose,
  onModelChange,
  onAppearanceChange,
  onAnimationChange,
  onBehaviorChange,
}: AvatarCustomizationPanelProps) {
  const [models, setModels] = useState<AvatarModel[]>(AVAILABLE_MODELS);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    models: true,
    appearance: false,
    animation: false,
    behavior: false,
  });

  const [appearance, setAppearance] = useState<AppearanceSettings>({
    scale: 1,
    skinTone: 'medium',
    headShape: 'round',
    eyeColor: 'blue',
    hairStyle: 'long',
    outfit: 'casual',
  });

  const [animation, setAnimation] = useState<AnimationSettings>({
    breathingIntensity: 0.5,
    headTiltRange: 0.3,
    eyeDartSpeed: 1,
    idleAnimationIntensity: 0.5,
    enableBlinking: true,
    enableHeadTracking: true,
  });

  const [behavior, setBehavior] = useState<BehaviorSettings>({
    respiration: true,
    eyeMovement: true,
    headMovement: true,
    expressiveness: 0.7,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleModelSelect = (modelId: string) => {
    setModels((prev) =>
      prev.map((m) => ({
        ...m,
        isSelected: m.id === modelId,
      }))
    );
    onModelChange?.(modelId);
  };

  const handleAppearanceChange = (
    key: keyof AppearanceSettings,
    value: any
  ) => {
    const newAppearance = { ...appearance, [key]: value };
    setAppearance(newAppearance);
    onAppearanceChange?.(newAppearance);
  };

  const handleAnimationChange = (
    key: keyof AnimationSettings,
    value: any
  ) => {
    const newAnimation = { ...animation, [key]: value };
    setAnimation(newAnimation);
    onAnimationChange?.(newAnimation);
  };

  const handleBehaviorChange = (
    key: keyof BehaviorSettings,
    value: any
  ) => {
    const newBehavior = { ...behavior, [key]: value };
    setBehavior(newBehavior);
    onBehaviorChange?.(newBehavior);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-background/70 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed inset-y-0 left-0 w-full max-w-2xl bg-card border-r border-primary/30 z-50 overflow-y-auto"
            initial={{ x: -500 }}
            animate={{ x: 0 }}
            exit={{ x: -500 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-primary/20 bg-card/95 backdrop-blur">
              <div className="flex items-center gap-3">
                <Settings2 size={20} className="text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Avatar Customization
                </h2>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
              >
                <ChevronDown size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4 p-6">
              {/* Avatar Models Section */}
              <div className="space-y-3">
                <button
                  onClick={() => toggleSection('models')}
                  className="w-full flex items-center justify-between p-4 rounded-lg bg-secondary border border-border hover:border-primary/50 transition-colors"
                >
                  <span className="text-sm font-semibold text-primary">
                    Avatar Models
                  </span>
                  <motion.div
                    animate={{
                      rotate: expandedSections.models ? 180 : 0,
                    }}
                  >
                    <ChevronDown size={16} className="text-muted-foreground" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {expandedSections.models && (
                    <motion.div
                      className="space-y-2"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {models.map((model) => (
                        <motion.button
                          key={model.id}
                          onClick={() => handleModelSelect(model.id)}
                          className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                            model.isSelected
                              ? 'bg-primary/10 border-primary'
                              : 'bg-secondary border-border hover:border-primary/50'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-sm font-semibold text-foreground">
                                {model.name}
                              </h3>
                              <p className="text-xs text-muted-foreground mt-1">
                                {model.description}
                              </p>
                            </div>
                            <div
                              className={`w-4 h-4 rounded border-2 flex-shrink-0 ${
                                model.isSelected
                                  ? 'bg-primary border-primary'
                                  : 'border-muted-foreground'
                              }`}
                            />
                          </div>
                        </motion.button>
                      ))}

                      {/* Custom Model Upload */}
                      <button className="w-full p-4 rounded-lg border-2 border-dashed border-primary/50 hover:border-primary transition-colors text-left">
                        <div className="flex items-center gap-3">
                          <Upload size={16} className="text-primary" />
                          <div>
                            <h3 className="text-sm font-semibold text-primary">
                              Upload Custom Model
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              GLTF/GLB format
                            </p>
                          </div>
                        </div>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Appearance Section */}
              <div className="space-y-3">
                <button
                  onClick={() => toggleSection('appearance')}
                  className="w-full flex items-center justify-between p-4 rounded-lg bg-secondary border border-border hover:border-primary/50 transition-colors"
                >
                  <span className="text-sm font-semibold text-primary">
                    Appearance
                  </span>
                  <motion.div
                    animate={{
                      rotate: expandedSections.appearance ? 180 : 0,
                    }}
                  >
                    <ChevronDown size={16} className="text-muted-foreground" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {expandedSections.appearance && (
                    <motion.div
                      className="space-y-4 p-4 rounded-lg bg-secondary border border-border"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {/* Scale Slider */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Scale: {appearance.scale.toFixed(2)}x
                        </label>
                        <input
                          type="range"
                          min="0.5"
                          max="2"
                          step="0.1"
                          value={appearance.scale}
                          onChange={(e) =>
                            handleAppearanceChange('scale', parseFloat(e.target.value))
                          }
                          className="w-full accent-primary"
                        />
                      </div>

                      {/* Skin Tone */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Skin Tone
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {SKIN_TONES.map((tone) => (
                            <button
                              key={tone.value}
                              onClick={() =>
                                handleAppearanceChange('skinTone', tone.value)
                              }
                              className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                                appearance.skinTone === tone.value
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-input text-secondary-foreground hover:bg-input/80'
                              }`}
                            >
                              {tone.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Head Shape */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Head Shape
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {HEAD_SHAPES.map((shape) => (
                            <button
                              key={shape.value}
                              onClick={() =>
                                handleAppearanceChange('headShape', shape.value)
                              }
                              className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                                appearance.headShape === shape.value
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-input text-secondary-foreground hover:bg-input/80'
                              }`}
                            >
                              {shape.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Eye Color */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Eye Color
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {EYE_COLORS.map((color) => (
                            <button
                              key={color.value}
                              onClick={() =>
                                handleAppearanceChange('eyeColor', color.value)
                              }
                              className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                                appearance.eyeColor === color.value
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-input text-secondary-foreground hover:bg-input/80'
                              }`}
                            >
                              {color.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Hair Style */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Hair Style
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {HAIR_STYLES.map((style) => (
                            <button
                              key={style.value}
                              onClick={() =>
                                handleAppearanceChange('hairStyle', style.value)
                              }
                              className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                                appearance.hairStyle === style.value
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-input text-secondary-foreground hover:bg-input/80'
                              }`}
                            >
                              {style.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Outfit */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Outfit Style
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {OUTFIT_STYLES.map((outfit) => (
                            <button
                              key={outfit.value}
                              onClick={() =>
                                handleAppearanceChange('outfit', outfit.value)
                              }
                              className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                                appearance.outfit === outfit.value
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-input text-secondary-foreground hover:bg-input/80'
                              }`}
                            >
                              {outfit.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Animation Section */}
              <div className="space-y-3">
                <button
                  onClick={() => toggleSection('animation')}
                  className="w-full flex items-center justify-between p-4 rounded-lg bg-secondary border border-border hover:border-primary/50 transition-colors"
                >
                  <span className="text-sm font-semibold text-primary">
                    Animation Settings
                  </span>
                  <motion.div
                    animate={{
                      rotate: expandedSections.animation ? 180 : 0,
                    }}
                  >
                    <ChevronDown size={16} className="text-muted-foreground" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {expandedSections.animation && (
                    <motion.div
                      className="space-y-4 p-4 rounded-lg bg-secondary border border-border"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {/* Breathing Intensity */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Breathing Intensity:{' '}
                          {(animation.breathingIntensity * 100).toFixed(0)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={animation.breathingIntensity}
                          onChange={(e) =>
                            handleAnimationChange(
                              'breathingIntensity',
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full accent-primary"
                        />
                      </div>

                      {/* Head Tilt Range */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Head Tilt Range:{' '}
                          {(animation.headTiltRange * 100).toFixed(0)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={animation.headTiltRange}
                          onChange={(e) =>
                            handleAnimationChange(
                              'headTiltRange',
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full accent-primary"
                        />
                      </div>

                      {/* Eye Dart Speed */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Eye Dart Speed: {animation.eyeDartSpeed.toFixed(1)}x
                        </label>
                        <input
                          type="range"
                          min="0.5"
                          max="2"
                          step="0.1"
                          value={animation.eyeDartSpeed}
                          onChange={(e) =>
                            handleAnimationChange(
                              'eyeDartSpeed',
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full accent-primary"
                        />
                      </div>

                      {/* Idle Animation Intensity */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Idle Animation Intensity:{' '}
                          {(animation.idleAnimationIntensity * 100).toFixed(0)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={animation.idleAnimationIntensity}
                          onChange={(e) =>
                            handleAnimationChange(
                              'idleAnimationIntensity',
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full accent-primary"
                        />
                      </div>

                      {/* Toggle Blinking */}
                      <div className="flex items-center justify-between p-3 rounded bg-input">
                        <label className="text-xs font-semibold text-secondary-foreground">
                          Enable Blinking
                        </label>
                        <button
                          onClick={() =>
                            handleAnimationChange(
                              'enableBlinking',
                              !animation.enableBlinking
                            )
                          }
                          className={`relative w-10 h-6 rounded-full transition-colors ${
                            animation.enableBlinking
                              ? 'bg-primary'
                              : 'bg-muted'
                          }`}
                        >
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full"
                            animate={{
                              left: animation.enableBlinking ? 20 : 2,
                            }}
                          />
                        </button>
                      </div>

                      {/* Toggle Head Tracking */}
                      <div className="flex items-center justify-between p-3 rounded bg-input">
                        <label className="text-xs font-semibold text-secondary-foreground">
                          Enable Head Tracking
                        </label>
                        <button
                          onClick={() =>
                            handleAnimationChange(
                              'enableHeadTracking',
                              !animation.enableHeadTracking
                            )
                          }
                          className={`relative w-10 h-6 rounded-full transition-colors ${
                            animation.enableHeadTracking
                              ? 'bg-primary'
                              : 'bg-muted'
                          }`}
                        >
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full"
                            animate={{
                              left: animation.enableHeadTracking ? 20 : 2,
                            }}
                          />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Behavior Section */}
              <div className="space-y-3">
                <button
                  onClick={() => toggleSection('behavior')}
                  className="w-full flex items-center justify-between p-4 rounded-lg bg-secondary border border-border hover:border-primary/50 transition-colors"
                >
                  <span className="text-sm font-semibold text-primary">
                    Behavior Settings
                  </span>
                  <motion.div
                    animate={{
                      rotate: expandedSections.behavior ? 180 : 0,
                    }}
                  >
                    <ChevronDown size={16} className="text-muted-foreground" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {expandedSections.behavior && (
                    <motion.div
                      className="space-y-4 p-4 rounded-lg bg-secondary border border-border"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {/* Expressiveness */}
                      <div>
                        <label className="text-xs font-semibold text-secondary-foreground block mb-2">
                          Expressiveness:{' '}
                          {(behavior.expressiveness * 100).toFixed(0)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={behavior.expressiveness}
                          onChange={(e) =>
                            handleBehaviorChange(
                              'expressiveness',
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full accent-primary"
                        />
                      </div>

                      {/* Toggle Respiration */}
                      <div className="flex items-center justify-between p-3 rounded bg-input">
                        <label className="text-xs font-semibold text-secondary-foreground">
                          Respiration
                        </label>
                        <button
                          onClick={() =>
                            handleBehaviorChange(
                              'respiration',
                              !behavior.respiration
                            )
                          }
                          className={`relative w-10 h-6 rounded-full transition-colors ${
                            behavior.respiration ? 'bg-primary' : 'bg-muted'
                          }`}
                        >
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full"
                            animate={{
                              left: behavior.respiration ? 20 : 2,
                            }}
                          />
                        </button>
                      </div>

                      {/* Toggle Eye Movement */}
                      <div className="flex items-center justify-between p-3 rounded bg-input">
                        <label className="text-xs font-semibold text-secondary-foreground">
                          Eye Movement
                        </label>
                        <button
                          onClick={() =>
                            handleBehaviorChange(
                              'eyeMovement',
                              !behavior.eyeMovement
                            )
                          }
                          className={`relative w-10 h-6 rounded-full transition-colors ${
                            behavior.eyeMovement ? 'bg-primary' : 'bg-muted'
                          }`}
                        >
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full"
                            animate={{
                              left: behavior.eyeMovement ? 20 : 2,
                            }}
                          />
                        </button>
                      </div>

                      {/* Toggle Head Movement */}
                      <div className="flex items-center justify-between p-3 rounded bg-input">
                        <label className="text-xs font-semibold text-secondary-foreground">
                          Head Movement
                        </label>
                        <button
                          onClick={() =>
                            handleBehaviorChange(
                              'headMovement',
                              !behavior.headMovement
                            )
                          }
                          className={`relative w-10 h-6 rounded-full transition-colors ${
                            behavior.headMovement ? 'bg-primary' : 'bg-muted'
                          }`}
                        >
                          <motion.div
                            className="absolute top-1 w-4 h-4 bg-white rounded-full"
                            animate={{
                              left: behavior.headMovement ? 20 : 2,
                            }}
                          />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
                <button className="px-4 py-3 rounded-lg bg-chart-3 text-primary-foreground text-xs font-semibold hover:bg-chart-3/90 transition-colors flex items-center justify-center gap-2">
                  <Download size={14} />
                  Export Preset
                </button>
                <button className="px-4 py-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                  <Upload size={14} />
                  Import Preset
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
