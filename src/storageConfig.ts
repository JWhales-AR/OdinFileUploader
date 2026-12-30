import "dotenv/config";

const SUPPORTED_PROVIDERS = ["local", "cloudinary"];
const LOCAL_DIR_DEFAULT = "/mnt/tmp/uploads";
const CLOUDINARY_DIR_DEFAULT = "odinFileDir";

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
      return process.env.LOCAL_DIR ?? LOCAL_DIR_DEFAULT;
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
