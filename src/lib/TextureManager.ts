import * as THREE from 'three';

class TextureManager {
  private static instance: TextureManager;
  private textureCache: Map<string, THREE.Texture> = new Map();
  private textureLoader = new THREE.TextureLoader();
  private materialCache: Map<string, THREE.Material> = new Map();

  private constructor() {}

  static getInstance(): TextureManager {
    if (!TextureManager.instance) {
      TextureManager.instance = new TextureManager();
    }
    return TextureManager.instance;
  }

  loadTexture(url: string, config?: { wrapS?: THREE.Wrapping; wrapT?: THREE.Wrapping; repeat?: [number, number] }): THREE.Texture {
    const cacheKey = `${url}_${JSON.stringify(config || {})}`;
    
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey)!;
    }

    const texture = this.textureLoader.load(url);
    
    if (config) {
      if (config.wrapS) texture.wrapS = config.wrapS;
      if (config.wrapT) texture.wrapT = config.wrapT;
      if (config.repeat) texture.repeat.set(config.repeat[0], config.repeat[1]);
    }
    
    this.textureCache.set(cacheKey, texture);
    return texture;
  }

  // Create shared materials to reduce texture unit usage
  createSharedMaterial(key: string, materialConfig: THREE.MeshStandardMaterialParameters): THREE.Material {
    if (this.materialCache.has(key)) {
      return this.materialCache.get(key)!;
    }

    const material = new THREE.MeshStandardMaterial(materialConfig);
    this.materialCache.set(key, material);
    return material;
  }

  disposeTexture(url: string): void {
    const keysToDelete = Array.from(this.textureCache.keys()).filter(key => key.startsWith(url));
    keysToDelete.forEach(key => {
      const texture = this.textureCache.get(key)!;
      texture.dispose();
      this.textureCache.delete(key);
    });
  }

  disposeMaterial(key: string): void {
    if (this.materialCache.has(key)) {
      const material = this.materialCache.get(key)!;
      material.dispose();
      this.materialCache.delete(key);
    }
  }

  disposeAll(): void {
    this.textureCache.forEach(texture => texture.dispose());
    this.materialCache.forEach(material => material.dispose());
    this.textureCache.clear();
    this.materialCache.clear();
  }
}

export default TextureManager.getInstance();