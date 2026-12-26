'use client';

import { Pause, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/navbar/icon-button';

interface MotionToggleProps {
  paused: boolean;
  onToggle: () => void;
}

export function MotionToggle({ paused, onToggle }: MotionToggleProps) {
  const { t } = useTranslation();
  const Icon = paused ? Play : Pause;

  return (
    <IconButton
      onClick={onToggle}
      aria-label={t('nav.pause')}
      aria-pressed={paused}
      className="motion-reduce:hidden"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </IconButton>
  );
}
