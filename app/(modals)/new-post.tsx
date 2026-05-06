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
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useCreatePost } from '@/hooks/useUpload';
import { colors, typography } from '@/lib/constants';
import Svg, { Path } from 'react-native-svg';

function CloseIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M18 6 6 18M6 6l12 12" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export default function NewPostScreen() {
  const [selectedUris, setSelectedUris] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [disableComments, setDisableComments] = useState(false);
  const [hideLikes, setHideLikes] = useState(false);
  const { mutate: createPost, isPending } = useCreatePost();

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedUris(result.assets.map((a) => a.uri));
    }
  };

  const handleShare = () => {
    if (selectedUris.length === 0) return;
    createPost(
      {
        mediaUris: selectedUris,
        mediaTypes: selectedUris.map(() => 'image'),
        caption,
        locationName: location,
        disableComments,
        hideLikeCount: hideLikes,
      },
      {
        onSuccess: () => router.replace('/(tabs)'),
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
        <Text style={styles.title}>New post</Text>
        <Pressable
          onPress={handleShare}
          disabled={selectedUris.length === 0 || isPending}
        >
          <Text style={[styles.shareText, selectedUris.length === 0 && styles.shareDisabled]}>
            Share
          </Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        {selectedUris.length === 0 ? (
          <Pressable style={styles.mediaPicker} onPress={pickImages}>
            <Text style={styles.mediaPickerIcon}>📷</Text>
            <Text style={styles.mediaPickerText}>Select photos</Text>
          </Pressable>
        ) : (
          <View style={styles.preview}>
            <Image
              source={{ uri: selectedUris[0] }}
              style={styles.previewImage}
              contentFit="cover"
            />
            <Pressable style={styles.changeMedia} onPress={pickImages}>
              <Text style={styles.changeMediaText}>Change</Text>
            </Pressable>
          </View>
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

        <View style={styles.field}>
          <TextInput
            style={styles.fieldInput}
            placeholder="Add location..."
            placeholderTextColor={colors.secondaryText}
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Advanced settings</Text>
          <View style={styles.toggle}>
            <Text style={styles.toggleLabel}>Hide like count</Text>
            <Switch
              value={hideLikes}
              onValueChange={setHideLikes}
              trackColor={{ true: colors.primary }}
              thumbColor="white"
            />
          </View>
          <View style={styles.toggle}>
            <Text style={styles.toggleLabel}>Turn off commenting</Text>
            <Switch
              value={disableComments}
              onValueChange={setDisableComments}
              trackColor={{ true: colors.primary }}
              thumbColor="white"
            />
          </View>
        </View>
      </ScrollView>

      {isPending && (
        <View style={styles.uploading}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.uploadingText}>Sharing...</Text>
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
    height: 300,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  mediaPickerIcon: { fontSize: 48 },
  mediaPickerText: { ...typography.body, color: colors.secondaryText },
  preview: { position: 'relative' },
  previewImage: { width: '100%', aspectRatio: 1 },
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
    minHeight: 60,
  },
  field: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  fieldInput: { color: colors.primaryText, fontSize: 14 },
  section: { padding: 16 },
  sectionTitle: { ...typography.small, color: colors.secondaryText, fontWeight: '600', marginBottom: 12 },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  toggleLabel: { ...typography.body, color: colors.primaryText },
  uploading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  uploadingText: { ...typography.body, color: colors.primaryText },
});
