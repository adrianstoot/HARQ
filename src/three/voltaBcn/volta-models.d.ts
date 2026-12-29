declare module '*/models/*.js' {
  const meta: import('./voltaRuntime').VoltaModelMeta;
  const FILM: { on: boolean } | undefined;
  function build(k: unknown, detail?: number): Promise<unknown> | unknown;
  export { meta, FILM, build };
}
declare module './models/*.js' {
  const meta: import('./voltaRuntime').VoltaModelMeta;
  const FILM: { on: boolean } | undefined;
  function build(k: unknown, detail?: number): Promise<unknown> | unknown;
  export { meta, FILM, build };
}
