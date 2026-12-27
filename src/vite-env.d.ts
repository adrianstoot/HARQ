/// <reference types="vite/client" />

declare module '*?url' {
  const src: string;
  export default src;
}

declare module 'virtual:miniatures-3d' {
  const ids: string[];
  export default ids;
}
