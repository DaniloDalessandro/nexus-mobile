import { View } from 'react-native';
import { Skeleton } from './Skeleton';

export function HomeSkeleton() {
  return (
    <View className="px-4 py-6 gap-6">
      <View className="flex-row items-center justify-between">
        <View className="gap-2">
          <Skeleton className="w-16 h-4 rounded-full" />
          <Skeleton className="w-32 h-7 rounded-lg" />
        </View>
        <Skeleton className="w-11 h-11 rounded-full" />
      </View>
      <View className="flex-row gap-3">
        <Skeleton className="flex-1 h-24 rounded-xl" />
        <Skeleton className="flex-1 h-24 rounded-xl" />
      </View>
      <View className="flex-row gap-3">
        <Skeleton className="flex-1 h-24 rounded-xl" />
        <Skeleton className="flex-1 h-24 rounded-xl" />
      </View>
      <Skeleton className="w-full h-12 rounded-xl" />
      <View className="gap-3">
        <Skeleton className="w-40 h-5 rounded-md" />
        <Skeleton className="w-full h-28 rounded-xl" />
        <Skeleton className="w-full h-28 rounded-xl" />
      </View>
    </View>
  );
}

export function QuizListSkeleton() {
  return (
    <View className="px-4 py-4 gap-4">
      <Skeleton className="w-60 h-5 rounded-md" />
      <View className="flex-row gap-2">
        <Skeleton className="w-16 h-8 rounded-full" />
        <Skeleton className="w-16 h-8 rounded-full" />
        <Skeleton className="w-16 h-8 rounded-full" />
      </View>
      <View className="gap-3 mt-2">
        <Skeleton className="w-full h-32 rounded-xl" />
        <Skeleton className="w-full h-32 rounded-xl" />
        <Skeleton className="w-full h-32 rounded-xl" />
        <Skeleton className="w-full h-32 rounded-xl" />
      </View>
    </View>
  );
}

export function QuizDetailSkeleton() {
  return (
    <View className="px-4 py-4 gap-5">
      <Skeleton className="w-3/4 h-8 rounded-lg" />
      <Skeleton className="w-full h-5 rounded-md" />
      <Skeleton className="w-2/3 h-5 rounded-md" />
      <View className="flex-row gap-3">
        <Skeleton className="flex-1 h-20 rounded-xl" />
        <Skeleton className="flex-1 h-20 rounded-xl" />
        <Skeleton className="flex-1 h-20 rounded-xl" />
      </View>
      <Skeleton className="w-full h-12 rounded-xl" />
      <Skeleton className="w-full h-12 rounded-xl" />
      <View className="gap-3 mt-2">
        <Skeleton className="w-40 h-5 rounded-md" />
        <Skeleton className="w-full h-14 rounded-lg" />
        <Skeleton className="w-full h-14 rounded-lg" />
        <Skeleton className="w-full h-14 rounded-lg" />
      </View>
    </View>
  );
}

export function RankingSkeleton() {
  return (
    <View className="px-4 py-4 gap-5">
      <Skeleton className="w-2/3 h-8 rounded-lg" />
      <View className="flex-row gap-3">
        <Skeleton className="flex-1 h-32 rounded-xl" />
        <Skeleton className="flex-1 h-32 rounded-xl" />
        <Skeleton className="flex-1 h-32 rounded-xl" />
      </View>
      <Skeleton className="w-full h-20 rounded-xl" />
      <Skeleton className="w-full h-16 rounded-lg" />
      <Skeleton className="w-full h-16 rounded-lg" />
      <Skeleton className="w-full h-16 rounded-lg" />
      <Skeleton className="w-full h-16 rounded-lg" />
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <View className="px-4 py-4 gap-5">
      <View className="items-center gap-3 py-4">
        <Skeleton className="w-20 h-20 rounded-full" />
        <Skeleton className="w-40 h-6 rounded-md" />
        <Skeleton className="w-32 h-4 rounded-full" />
      </View>
      <View className="gap-3">
        <Skeleton className="w-full h-12 rounded-lg" />
        <Skeleton className="w-full h-12 rounded-lg" />
        <Skeleton className="w-full h-12 rounded-lg" />
      </View>
      <View className="gap-3 mt-2">
        <Skeleton className="w-full h-14 rounded-lg" />
        <Skeleton className="w-full h-14 rounded-lg" />
      </View>
    </View>
  );
}

export function NotificationSkeleton() {
  return (
    <View className="px-4 py-4 gap-3">
      <Skeleton className="w-32 h-5 rounded-md" />
      <Skeleton className="w-full h-20 rounded-xl" />
      <Skeleton className="w-full h-20 rounded-xl" />
      <Skeleton className="w-full h-20 rounded-xl" />
      <Skeleton className="w-full h-20 rounded-xl" />
      <Skeleton className="w-full h-20 rounded-xl" />
    </View>
  );
}

export function ChatSkeleton() {
  return (
    <View className="px-4 py-4 gap-4">
      <View className="flex-row justify-end">
        <Skeleton className="w-3/4 h-14 rounded-2xl rounded-tr-sm" />
      </View>
      <View className="flex-row justify-start">
        <Skeleton className="w-2/3 h-20 rounded-2xl rounded-tl-sm" />
      </View>
      <View className="flex-row justify-end">
        <Skeleton className="w-1/2 h-10 rounded-2xl rounded-tr-sm" />
      </View>
      <View className="flex-row justify-start">
        <Skeleton className="w-3/4 h-24 rounded-2xl rounded-tl-sm" />
      </View>
    </View>
  );
}

export function FormSkeleton() {
  return (
    <View className="px-4 py-4 gap-4">
      <Skeleton className="w-1/3 h-5 rounded-md" />
      <Skeleton className="w-full h-12 rounded-lg" />
      <Skeleton className="w-1/3 h-5 rounded-md" />
      <Skeleton className="w-full h-12 rounded-lg" />
      <Skeleton className="w-1/3 h-5 rounded-md" />
      <Skeleton className="w-full h-12 rounded-lg" />
      <Skeleton className="w-40 h-5 rounded-md" />
      <Skeleton className="w-full h-20 rounded-lg" />
    </View>
  );
}
