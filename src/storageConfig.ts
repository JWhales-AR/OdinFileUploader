import "dotenv/config";

const SUPPORTED_PROVIDERS = ["local", "cloudinary"];
const CLOUDINARY_DIR_DEFAULT = "odinFileDir";
const LOCAL_DIR = "src/public/uploads";
export const LOCAL_DIR_STATIC = "uploads";

export function getStorageProvider(): string {
  const storageProvider = process.env.STORAGE_PROVIDER ?? "local";
  if (SUPPORTED_PROVIDERS.indexOf(storageProvider) !== -1) {
    return storageProvider;
  } else {
    throw new Error("Specified unsupported storage provider");
  }
}

export function getStorageDir(): string | undefined {
  switch (getStorageProvider()) {
    case "local":
      return LOCAL_DIR;
    case "cloudinary":
      return process.env.CLOUDINARY_DIR ?? CLOUDINARY_DIR_DEFAULT;
  }
}

export function useMemoryStorage(): boolean {
  switch (getStorageProvider()) {
    case "cloudinary":
      return true;
    default:
      return false;
  }
}
