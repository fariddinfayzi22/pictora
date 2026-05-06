import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useCreateReel } from '@/hooks/useUpload';
import { colors, typography } from '@/lib/constants';
import Svg, { Path } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function CloseIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M18 6 6 18M6 6l12 12" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export default function NewReelScreen() {
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [thumbnailUri, setThumbnailUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const { mutate: createReel, isPending } = useCreateReel();

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: true,
      videoMaxDuration: 90,
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setVideoUri(result.assets[0].uri);
      if (result.assets[0].uri) {
        setThumbnailUri(null);
      }
    }
  };

  const handleShare = () => {
    if (!videoUri) return;
    createReel(
      {
        videoUri,
        thumbnailUri: thumbnailUri ?? undefined,
        caption,
      },
      {
        onSuccess: () => router.replace('/(tabs)/reels'),
        onError: (err: any) => Alert.alert('Error', err.message),
      }
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <CloseIcon />
        </Pressable>
        <Text style={styles.title}>New reel</Text>
        <Pressable
          onPress={handleShare}
          disabled={!videoUri || isPending}
        >
          <Text style={[styles.shareText, (!videoUri || isPending) && styles.shareDisabled]}>
            Share
          </Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        {videoUri ? (
          <View style={styles.videoPreview}>
            <View style={styles.videoPlaceholder}>
              <Text style={styles.videoIcon}>🎬</Text>
              <Text style={styles.videoSelectedText}>Video selected</Text>
            </View>
            <Pressable style={styles.changeMedia} onPress={pickVideo}>
              <Text style={styles.changeMediaText}>Change video</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable style={styles.mediaPicker} onPress={pickVideo}>
            <Text style={styles.mediaPickerIcon}>🎬</Text>
            <Text style={styles.mediaPickerText}>Select a video (up to 90s)</Text>
            <Text style={styles.mediaPickerSub}>From your camera roll</Text>
          </Pressable>
        )}

        <View style={styles.captionRow}>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            placeholderTextColor={colors.secondaryText}
            value={caption}
            onChangeText={setCaption}
            multiline
            maxLength={2200}
            selectionColor={colors.primary}
          />
        </View>
      </ScrollView>

      {isPending && (
        <View style={styles.uploading}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.uploadingText}>Uploading reel...</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { ...typography.headerTitle, color: colors.primaryText },
  shareText: { ...typography.button, color: colors.primary },
  shareDisabled: { opacity: 0.4 },
  scroll: { flex: 1 },
  mediaPicker: {
    height: 320,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  mediaPickerIcon: { fontSize: 56 },
  mediaPickerText: { ...typography.body, color: colors.primaryText, fontWeight: '600' },
  mediaPickerSub: { ...typography.small, color: colors.secondaryText },
  videoPreview: {
    height: 320,
    backgroundColor: '#111',
    position: 'relative',
  },
  videoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 320,
  },
  videoIcon: { fontSize: 56 },
  videoSelectedText: { ...typography.body, color: colors.secondaryText },
  changeMedia: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  changeMediaText: { color: 'white', fontSize: 12, fontWeight: '600' },
  captionRow: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  captionInput: {
    color: colors.primaryText,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 80,
  },
  uploading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  uploadingText: { ...typography.body, color: colors.primaryText },
});
