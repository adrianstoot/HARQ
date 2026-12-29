import type { VoltaCompiledModel, VoltaModelModule, VoltaSingleObject } from '../voltaRuntime';

export function ensureRuntimeTextures(): void;
export function compile(mod: VoltaModelModule, detail?: number): Promise<VoltaCompiledModel>;
export function single(c: VoltaCompiledModel): VoltaSingleObject;
export function triangles(c: VoltaCompiledModel): number;
