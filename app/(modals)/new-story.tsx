import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useCreateStory } from '@/hooks/useUpload';
import { colors, typography } from '@/lib/constants';
import Svg, { Path } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function CloseIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M18 6 6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export default function NewStoryScreen() {
  const [selectedUri, setSelectedUri] = useState<string | null>(null);
  const { mutate: createStory, isPending } = useCreateStory();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [9, 16],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedUri(result.assets[0].uri);
    }
  };

  const handleShare = () => {
    if (!selectedUri) return;
    createStory(
      { mediaUri: selectedUri },
      {
        onSuccess: () => router.replace('/(tabs)'),
        onError: (err: any) => Alert.alert('Error', err.message),
      }
    );
  };

  return (
    <View style={styles.container}>
      {selectedUri ? (
        <Image source={{ uri: selectedUri }} style={styles.preview} contentFit="cover" />
      ) : (
        <Pressable style={styles.picker} onPress={pickImage}>
          <Text style={styles.pickerIcon}>📷</Text>
          <Text style={styles.pickerText}>Select a photo for your story</Text>
        </Pressable>
      )}

      <SafeAreaView style={styles.header} edges={['top']}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <CloseIcon />
        </Pressable>
        <Text style={styles.title}>New story</Text>
        <View style={{ width: 24 }} />
      </SafeAreaView>

      {selectedUri && (
        <SafeAreaView style={styles.footer} edges={['bottom']}>
          <Pressable style={styles.changeBtn} onPress={pickImage}>
            <Text style={styles.changeBtnText}>Change photo</Text>
          </Pressable>
          <Pressable
            style={[styles.shareBtn, isPending && styles.shareBtnDisabled]}
            onPress={handleShare}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.shareBtnText}>Share to story</Text>
            )}
          </Pressable>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  preview: {
    ...StyleSheet.absoluteFillObject,
  },
  picker: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#111',
  },
  pickerIcon: { fontSize: 64 },
  pickerText: { ...typography.body, color: colors.secondaryText },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    height: 60,
  },
  title: { ...typography.headerTitle, color: 'white' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  changeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
  },
  changeBtnText: { ...typography.button, color: 'white' },
  shareBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  shareBtnDisabled: { opacity: 0.6 },
  shareBtnText: { ...typography.button, color: 'white' },
});
