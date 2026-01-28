/// <reference types="vite/client" />

declare module '*.css' {
  const content: string;
  export default content;
}

declare module '*.scss' {
  const content: string;
  export default content;
}

interface ImportMetaEnv {
  readonly VITE_BASENAME?: string;
  readonly REACT_APP_BASENAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
