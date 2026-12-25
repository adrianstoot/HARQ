import React from 'react';
import type { AppSettings } from '@/types/harq';
import { ConstructorGameScreen } from '@/builder/ConstructorGameScreen';

interface PantheonBuilderScreenProps {
  settings: AppSettings;
  onBack: () => void;
  onOpenPantheonRecord: () => void;
}

/**
 * Delegates directly to the modular First-Person Three.js Pantheon Constructor
 * (`src/builder/ConstructorGameScreen.tsx`).
 */
export const PantheonBuilderScreen: React.FC<PantheonBuilderScreenProps> = ({
  onBack,
  onOpenPantheonRecord,
}) => {
  return <ConstructorGameScreen onBack={onBack} onOpenPantheonRecord={onOpenPantheonRecord} />;
};
