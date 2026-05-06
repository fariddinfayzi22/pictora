import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
const EncodingType = { Base64: 'base64' as const };
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import { compressImage } from '@/lib/imageUtils';

export function useUploadMedia() {
  const [progress, setProgress] = useState(0);

  const uploadFile = async (uri: string, bucket: string, path: string): Promise<string> => {
    const compressed = await compressImage(uri);
    const base64 = await FileSystem.readAsStringAsync(compressed, {
      encoding: EncodingType.Base64,
    });
    const arrayBuffer = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, arrayBuffer, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return publicUrl;
  };

  const uploadVideo = async (uri: string, bucket: string, path: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, blob, {
        contentType: 'video/mp4',
        upsert: true,
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return publicUrl;
  };

  return { uploadFile, uploadVideo, progress, setProgress };
}

export function useCreatePost() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const { uploadFile } = useUploadMedia();

  return useMutation({
    mutationFn: async ({
      mediaUris,
      mediaTypes,
      caption,
      locationName,
      disableComments,
      hideLikeCount,
    }: {
      mediaUris: string[];
      mediaTypes: string[];
      caption: string;
      locationName?: string;
      disableComments?: boolean;
      hideLikeCount?: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const timestamp = Date.now();
      const mediaUrls = await Promise.all(
        mediaUris.map((uri, i) =>
          uploadFile(uri, 'posts', `${user.id}/${timestamp}_${i}.jpg`)
        )
      );

      const hashtags = (caption.match(/#\w+/g) ?? []).map((t) => t.slice(1).toLowerCase());
      const mentions = (caption.match(/@\w+/g) ?? []).map((t) => t.slice(1).toLowerCase());

      const { data, error } = await supabase
        .from('posts')
        .insert({
          user_id: user.id,
          media_urls: mediaUrls,
          media_types: mediaTypes,
          caption,
          hashtags,
          mentions,
          location_name: locationName ?? '',
          location_lat: null,
          location_lng: null,
          is_archived: false,
          disable_comments: disableComments ?? false,
          hide_like_count: hideLikeCount ?? false,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feed'] });
      qc.invalidateQueries({ queryKey: ['profile-posts', user?.id] });
    },
  });
}

export function useCreateStory() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const { uploadFile } = useUploadMedia();

  return useMutation({
    mutationFn: async ({ mediaUri }: { mediaUri: string }) => {
      if (!user) throw new Error('Not authenticated');

      const timestamp = Date.now();
      const mediaUrl = await uploadFile(mediaUri, 'stories', `${user.id}/${timestamp}_story.jpg`);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      const { data, error } = await supabase
        .from('stories')
        .insert({
          user_id: user.id,
          media_url: mediaUrl,
          media_type: 'image',
          duration: 5,
          text_overlays: [],
          link_url: '',
          expires_at: expiresAt,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stories'] });
    },
  });
}

export function useCreateReel() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const { uploadFile, uploadVideo } = useUploadMedia();

  return useMutation({
    mutationFn: async ({
      videoUri,
      thumbnailUri,
      caption,
    }: {
      videoUri: string;
      thumbnailUri?: string;
      caption: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const timestamp = Date.now();
      const videoUrl = await uploadVideo(videoUri, 'reels', `${user.id}/${timestamp}_reel.mp4`);

      let thumbnailUrl = '';
      if (thumbnailUri) {
        thumbnailUrl = await uploadFile(thumbnailUri, 'reels', `${user.id}/${timestamp}_thumb.jpg`);
      }

      const hashtags = (caption.match(/#\w+/g) ?? []).map((t) => t.slice(1).toLowerCase());
      const mentions = (caption.match(/@\w+/g) ?? []).map((t) => t.slice(1).toLowerCase());

      const { data, error } = await supabase
        .from('reels')
        .insert({
          user_id: user.id,
          video_url: videoUrl,
          thumbnail_url: thumbnailUrl,
          caption,
          audio_name: 'Original audio',
          duration: 15,
          hashtags,
          mentions,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reels'] });
    },
  });
}
