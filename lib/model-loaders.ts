import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

export type ModelProvider =
  | 'readyplayerme'
  | 'three-avatar'
  | 'mixamo'
  | 'custom';

export interface ModelLoaderOptions {
  onProgress?: (progress: number) => void;
  onError?: (error: Error) => void;
}

export interface LoadedModel {
  scene: THREE.Group | THREE.Scene;
  animations?: THREE.AnimationClip[];
  mixer?: THREE.AnimationMixer;
}

/**
 * Ready Player Me Model Loader
 * Loads avatars from Ready Player Me service
 */
export class ReadyPlayerMeLoader {
  static async load(
    avatarUrl: string,
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();

      loader.load(
        avatarUrl,
        (gltf) => {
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
          const err = new Error(`Failed to load Ready Player Me avatar: ${error.message}`);
          options.onError?.(err);
          reject(err);
        }
      );
    });
  }
}

/**
 * Three.js Procedural Avatar Loader
 * Generates avatars procedurally using Three.js primitives
 */
export class ThreeAvatarLoader {
  static async load(
    config: Record<string, any> = {},
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    return new Promise((resolve) => {
      // Simulate loading progress
      for (let i = 0; i <= 100; i += 10) {
        options.onProgress?.(i);
      }

      const avatar = new THREE.Group();

      // Head
      const headGeometry = new THREE.SphereGeometry(0.4, 32, 32);
      const headMaterial = new THREE.MeshStandardMaterial({
        color: 0xffdbac,
        roughness: 0.3,
        metalness: 0.1,
      });
      const head = new THREE.Mesh(headGeometry, headMaterial);
      head.position.y = 0.6;
      avatar.add(head);

      // Body
      const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.25, 0.8, 16);
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        roughness: 0.4,
      });
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      body.position.y = -0.4;
      avatar.add(body);

      // Arms
      const armGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8);
      const armMaterial = new THREE.MeshStandardMaterial({
        color: 0xffdbac,
        roughness: 0.3,
      });

      const leftArm = new THREE.Mesh(armGeometry, armMaterial);
      leftArm.position.set(-0.35, -0.1, 0);
      leftArm.rotation.z = Math.PI / 6;
      avatar.add(leftArm);

      const rightArm = new THREE.Mesh(armGeometry, armMaterial);
      rightArm.position.set(0.35, -0.1, 0);
      rightArm.rotation.z = -Math.PI / 6;
      avatar.add(rightArm);

      options.onProgress?.(100);

      resolve({
        scene: avatar,
        animations: [],
      });
    });
  }
}

/**
 * Mixamo Model Loader
 * Loads character models from Mixamo or similar sources
 */
export class MixamoLoader {
  static async load(
    modelUrl: string,
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();

      loader.load(
        modelUrl,
        (gltf) => {
          // Mixamo models typically come with animations
          const model: LoadedModel = {
            scene: gltf.scene,
            animations: gltf.animations,
          };

          if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            model.mixer = mixer;

            // Optionally play first animation
            if (gltf.animations[0]) {
              mixer.clipAction(gltf.animations[0]).play();
            }
          }

          resolve(model);
        },
        (progress) => {
          const percent = (progress.loaded / progress.total) * 100;
          options.onProgress?.(percent);
        },
        (error) => {
          const err = new Error(`Failed to load Mixamo model: ${error.message}`);
          options.onError?.(err);
          reject(err);
        }
      );
    });
  }
}

/**
 * Custom GLTF/GLB Loader
 * Generic loader for custom GLTF/GLB files
 */
export class CustomGLTFLoader {
  static async load(
    fileOrUrl: File | string,
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();

      const handleLoad = (gltf: any) => {
        const model: LoadedModel = {
          scene: gltf.scene,
          animations: gltf.animations,
        };

        if (gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(gltf.scene);
          model.mixer = mixer;
        }

        resolve(model);
      };

      const handleProgress = (progress: any) => {
        const percent = (progress.loaded / progress.total) * 100;
        options.onProgress?.(percent);
      };

      const handleError = (error: any) => {
        const err = new Error(`Failed to load custom model: ${error.message}`);
        options.onError?.(err);
        reject(err);
      };

      if (typeof fileOrUrl === 'string') {
        // Load from URL
        loader.load(fileOrUrl, handleLoad, handleProgress, handleError);
      } else {
        // Load from File
        const reader = new FileReader();
        reader.onload = (e) => {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const blob = new Blob([arrayBuffer]);
          const url = URL.createObjectURL(blob);

          loader.load(url, handleLoad, handleProgress, (error) => {
            URL.revokeObjectURL(url);
            handleError(error);
          });

          // Clean up after loading
          setTimeout(() => URL.revokeObjectURL(url), 100);
        };
        reader.onerror = () => {
          handleError(new Error('Failed to read file'));
        };
        reader.readAsArrayBuffer(fileOrUrl);
      }
    });
  }
}

/**
 * Model Loader Factory
 * Factory function to get appropriate loader based on provider
 */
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
      default:
        throw new Error(`Unknown model provider: ${provider}`);
    }
  }

  static async loadModel(
    provider: ModelProvider,
    source: string | File | Record<string, any>,
    options: ModelLoaderOptions = {}
  ): Promise<LoadedModel> {
    const loader = this.getLoader(provider);
    return loader.load(source as any, options);
  }
}
