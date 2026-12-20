import React, { useEffect, useImperativeHandle, useRef } from 'react';
import {
  mountEtsieLab,
  type EtsieLabController,
  type EtsieTestId,
  type EtsieTestOverrides,
} from '@/etsieLab/mountEtsieLab';

export interface EtsieVirtualLabHandle {
  selectTest: (id: EtsieTestId, overrides?: EtsieTestOverrides) => void;
}

interface EtsieVirtualLabProps {
  initialTestId?: EtsieTestId;
  suspended?: boolean;
  hidden?: boolean;
  onTestChange?: (id: EtsieTestId) => void;
}

export const EtsieVirtualLab = React.forwardRef<EtsieVirtualLabHandle, EtsieVirtualLabProps>(
  ({ initialTestId = 'H04', suspended = false, hidden = false, onTestChange }, ref) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const controllerRef = useRef<EtsieLabController | null>(null);
    const onTestChangeRef = useRef(onTestChange);
    onTestChangeRef.current = onTestChange;

    useImperativeHandle(ref, () => ({
      selectTest(id: EtsieTestId, overrides?: EtsieTestOverrides) {
        controllerRef.current?.selectTest(id, overrides);
      },
    }));

    useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const ctrl = mountEtsieLab(host, {
        initialTestId,
        onTestChange: (id) => onTestChangeRef.current?.(id),
      });
      controllerRef.current = ctrl;
      return () => {
        ctrl.destroy();
        controllerRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      controllerRef.current?.setSuspended(suspended || hidden);
    }, [suspended, hidden]);

    return (
      <div
        ref={hostRef}
        className="hq-cs-etsie-host"
        data-hidden={hidden ? 'true' : 'false'}
      />
    );
  },
);

EtsieVirtualLab.displayName = 'EtsieVirtualLab';
