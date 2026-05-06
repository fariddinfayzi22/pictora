import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { SEARCH_DEBOUNCE } from '@/lib/constants';
import { useDebounce } from './useDebounce';

export function useSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE);

  const results = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) return { users: [], hashtags: [], posts: [] };

      const [usersRes, hashtagsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .or(`username.ilike.%${debouncedQuery}%,full_name.ilike.%${debouncedQuery}%`)
          .limit(20),
        supabase
          .from('hashtags')
          .select('*')
          .ilike('name', `%${debouncedQuery}%`)
          .order('posts_count', { ascending: false })
          .limit(10),
      ]);

      return {
        users: usersRes.data ?? [],
        hashtags: hashtagsRes.data ?? [],
        posts: [],
      };
    },
    enabled: debouncedQuery.trim().length > 0,
    staleTime: 1000 * 30,
  });

  const clearQuery = () => setQuery('');

  return { query, setQuery, clearQuery, results };
}
