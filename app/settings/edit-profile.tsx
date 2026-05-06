import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Avatar } from '@/components/shared/Avatar';
import { Input } from '@/components/shared/Input';
import { useAuthStore } from '@/stores/authStore';
import { useUpdateProfile } from '@/hooks/useProfile';
import { useUploadMedia } from '@/hooks/useUpload';
import { compressAvatar } from '@/lib/imageUtils';
import { editProfileSchema, type EditProfileForm } from '@/lib/validators';
import { colors, typography } from '@/lib/constants';
import { supabase } from '@/lib/supabase';

export default function EditProfileScreen() {
  const { user } = useAuthStore();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const { uploadFile } = useUploadMedia();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      full_name: user?.full_name ?? '',
      username: user?.username ?? '',
      bio: user?.bio ?? '',
      website: user?.website ?? '',
    },
  });

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!result.canceled && user) {
      const compressed = await compressAvatar(result.assets[0].uri);
      const url = await uploadFile(compressed, 'avatars', `${user.id}.jpg`);
      updateProfile({ avatar_url: url });
    }
  };

  const onSubmit = (data: EditProfileForm) => {
    updateProfile(data, {
      onSuccess: () => router.back(),
      onError: (err: any) => Alert.alert('Error', err.message),
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Edit profile</Text>
        <Pressable onPress={handleSubmit(onSubmit)} disabled={isPending} hitSlop={8}>
          {isPending ? (
            <ActivityIndicator color={colors.primary} size="small" />
          ) : (
            <Text style={styles.done}>Done</Text>
          )}
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <Pressable style={styles.avatarSection} onPress={pickAvatar}>
          <Avatar uri={user?.avatar_url} size={88} />
          <Text style={styles.changePhoto}>Change profile photo</Text>
        </Pressable>

        <View style={styles.form}>
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                label="Name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.full_name?.message}
                returnKeyType="next"
              />
            )}
          />
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                label="Username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                error={errors.username?.message}
                returnKeyType="next"
              />
            )}
          />
          <Controller
            control={control}
            name="bio"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                label="Bio"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                numberOfLines={3}
                maxLength={150}
                error={errors.bio?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="website"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                label="Website"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType="url"
                error={errors.website?.message}
                returnKeyType="done"
              />
            )}
          />
        </View>
      </ScrollView>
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
  cancel: { ...typography.body, color: colors.primaryText },
  title: { ...typography.headerTitle, color: colors.primaryText },
  done: { ...typography.body, color: colors.primary, fontWeight: '600' },
  scroll: { padding: 16 },
  avatarSection: { alignItems: 'center', marginBottom: 24, gap: 10 },
  changePhoto: { ...typography.body, color: colors.primary, fontWeight: '600' },
  form: { gap: 16 },
});
