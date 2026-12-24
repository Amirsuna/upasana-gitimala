/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BASEROW_API_URL?: string;
  readonly VITE_BASEROW_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
