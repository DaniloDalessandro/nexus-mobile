import { render } from '@testing-library/react-native';
import {
  ChatSkeleton,
  FormSkeleton,
  HomeSkeleton,
  NotificationSkeleton,
  ProfileSkeleton,
  QuizDetailSkeleton,
  QuizListSkeleton,
  RankingSkeleton,
} from '@/components/ui/Skeletons';

const skeletons = {
  HomeSkeleton,
  QuizListSkeleton,
  QuizDetailSkeleton,
  RankingSkeleton,
  ProfileSkeleton,
  NotificationSkeleton,
  ChatSkeleton,
  FormSkeleton,
};

describe('Skeletons', () => {
  it.each(Object.entries(skeletons))('%s renderiza sem erro', async (_name, Skeleton) => {
    const { toJSON } = await render(<Skeleton />);
    expect(toJSON()).toBeTruthy();
  });
});
