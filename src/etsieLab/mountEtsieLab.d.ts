export type EtsieTestId = 'H01' | 'H02' | 'H03' | 'H04' | 'A01' | 'A02' | 'A03';

export interface EtsieTestOverrides {
  mat?: string;
  water?: number;
  agg?: number;
  additive?: number;
  rho?: number;
  age?: number;
  rate?: number;
}

export interface EtsieLabMountOptions {
  initialTestId?: EtsieTestId;
  onTestChange?: (id: EtsieTestId) => void;
}

export interface EtsieLabController {
  selectTest(id: EtsieTestId, overrides?: EtsieTestOverrides): void;
  setSuspended(suspended: boolean): void;
  getTestId(): EtsieTestId;
  destroy(): void;
}

export function mountEtsieLab(
  container: HTMLElement,
  options?: EtsieLabMountOptions,
): EtsieLabController;
