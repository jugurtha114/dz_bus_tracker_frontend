import React, { useState } from 'react';
import { View } from 'react-native';
import { StepIndicator } from '@ui/StepIndicator';
import { PrimaryButton } from '@ui/PrimaryButton';
import { SecondaryButton } from '@ui/SecondaryButton';

interface Step {
  title: string;
  content: React.ReactNode;
  isValid?: () => boolean;
}

interface Props {
  steps: Step[];
  onComplete: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
  completeLabel?: string;
}

export function MultiStepForm({ steps, onComplete, onCancel, isLoading = false, completeLabel = 'Soumettre' }: Props) {
  const [current, setCurrent] = useState(0);
  const isLast = current === steps.length - 1;
  const step = steps[current];

  const next = () => {
    if (step.isValid && !step.isValid()) return;
    if (isLast) { onComplete(); return; }
    setCurrent((c) => c + 1);
  };

  const back = () => {
    if (current === 0) { onCancel?.(); return; }
    setCurrent((c) => c - 1);
  };

  return (
    <View className="flex-1 gap-6">
      <StepIndicator current={current} total={steps.length} />
      <View className="flex-1">
        {step.content}
      </View>
      <View className="flex-row gap-3 pb-4">
        <SecondaryButton
          label={current === 0 ? 'Annuler' : 'Précédent'}
          onPress={back}
          className="flex-1"
        />
        <PrimaryButton
          label={isLast ? completeLabel : 'Suivant'}
          onPress={next}
          loading={isLast && isLoading}
          className="flex-1"
        />
      </View>
    </View>
  );
}
