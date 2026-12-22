import { useQuery } from '@tanstack/react-query';
import { fnBhSettings } from '@pie/api-client';

export function useEnhancementSettings(token?: string) {
  return useQuery({
    queryKey: ['bh-settings', token],
    enabled: !!token,
    queryFn: () => fnBhSettings({ data: { token: token ?? '' } }),
  });
}
