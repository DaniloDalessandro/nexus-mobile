import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { Card } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';

interface AppCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  elevation?: 0 | 1 | 2 | 3 | 4 | 5;
}

export function AppCard({ children, onPress, style, elevation = 1 }: AppCardProps) {
  const { colors } = useColorScheme();

  return (
    <Card
      onPress={onPress}
      elevation={elevation}
      style={[styles.card, { backgroundColor: colors.card }, style]}
    >
      <Card.Content style={styles.content}>{children}</Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12 },
  content: { padding: 0 },
});
