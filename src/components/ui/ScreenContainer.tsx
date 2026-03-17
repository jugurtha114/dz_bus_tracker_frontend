import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Props {
  children: React.ReactNode;
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  className?: string;
  contentClassName?: string;
}

export function ScreenContainer({ children, scrollable = false, keyboardAvoiding = false, className, contentClassName }: Props) {
  const content = scrollable ? (
    <ScrollView
      className={`flex-1 ${contentClassName ?? ''}`}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${contentClassName ?? ''}`}>{children}</View>
  );

  const inner = (
    <SafeAreaView className={`flex-1 bg-background-dark ${className ?? ''}`}>
      {content}
    </SafeAreaView>
  );

  if (keyboardAvoiding) {
    return (
      <KeyboardAvoidingView
        className="flex-1 bg-background-dark"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {inner}
      </KeyboardAvoidingView>
    );
  }

  return inner;
}
