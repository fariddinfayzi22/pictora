import * as ImageManipulator from 'expo-image-manipulator';
import { IMAGE_MAX_SIZE, IMAGE_QUALITY, AVATAR_THUMB_SIZE } from './constants';

export async function compressImage(uri: string): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: IMAGE_MAX_SIZE } }],
    { compress: IMAGE_QUALITY, format: ImageManipulator.SaveFormat.JPEG }
  );
  return result.uri;
}

export async function compressAvatar(uri: string): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: AVATAR_THUMB_SIZE, height: AVATAR_THUMB_SIZE } }],
    { compress: IMAGE_QUALITY, format: ImageManipulator.SaveFormat.JPEG }
  );
  return result.uri;
}

export async function cropToSquare(uri: string, size: number): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: size, height: size } }],
    { compress: IMAGE_QUALITY, format: ImageManipulator.SaveFormat.JPEG }
  );
  return result.uri;
}

export function getAspectRatio(width: number, height: number): number {
  return width / height;
}

export function normalizeAspectRatio(ratio: number): number {
  if (ratio > 1.91) return 1.91;
  if (ratio < 0.8) return 0.8;
  return ratio;
}
