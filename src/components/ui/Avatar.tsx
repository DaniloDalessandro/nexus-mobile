import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { useColorScheme } from '@/hooks/useColorScheme';
import { initials } from '@/utils/format';
import { cn } from '@/utils/cn';
import React from 'react';

const BLUR_HASH_CLOUD = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';
const BLUR_HASH_DARK = 'L05%JgIU?wbIM{M{RPj[~qRjM{Rj';

interface AvatarProps {
  url?: string | null;
  name?: string | null;
  size?: number;
  className?: string;
}

export function Avatar({ url, name, size = 40, className }: AvatarProps) {
  const { colors, isDark } = useColorScheme();

  const [imgError, setImgError] = React.useState(false);

  if (url && !imgError) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        className={cn(className)}
        contentFit="cover"
        placeholder={{ blurhash: isDark ? BLUR_HASH_DARK : BLUR_HASH_CLOUD }}
        accessibilityLabel={name ? `Avatar de ${name}` : 'Avatar'}
        transition={300}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.primary,
      }}
      className={cn('items-center justify-center', className)}
      accessibilityLabel={name ? `Avatar de ${name}` : 'Avatar'}
    >
      <Text
        style={{ color: colors.primaryForeground, fontSize: size * 0.4 }}
        className="font-semibold"
      >
        {initials(name)}
      </Text>
    </View>
  );
}
