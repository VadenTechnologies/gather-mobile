/**
 * GroupPostComposer Component
 * Bottom sheet for creating posts in a specific group
 */

import { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Textarea,
  Spinner,
} from '@chakra-ui/react';
import { X, Send, Camera, ImagePlus, Trash2 } from 'lucide-react';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useAuthStore } from '@/store/authStore';
import Parse from 'parse';

interface GroupPostComposerProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupName: string;
  onPostCreated?: () => void;
}

export default function GroupPostComposer({
  isOpen,
  onClose,
  groupId,
  groupName,
  onPostCreated,
}: GroupPostComposerProps) {
  const { church } = useAuthStore();
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadImage = async (dataUrl: string): Promise<string | null> => {
    try {
      const base64Data = dataUrl.split(',')[1];
      const file = new Parse.File('post-image.jpg', { base64: base64Data }, 'image/jpeg');
      await file.save();
      return file.url() ?? null;
    } catch (error) {
      console.error('Image upload failed:', error);
      return null;
    }
  };

  const handleTakePhoto = async () => {
    try {
      const photo = await CapacitorCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });
      if (photo.dataUrl) {
        setImagePreview(photo.dataUrl);
        setIsUploadingImage(true);
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) setImageUrl(uploadedUrl);
        setIsUploadingImage(false);
      }
    } catch (error) {
      console.error('Camera error:', error);
      setIsUploadingImage(false);
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const photo = await CapacitorCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });
      if (photo.dataUrl) {
        setImagePreview(photo.dataUrl);
        setIsUploadingImage(true);
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) setImageUrl(uploadedUrl);
        setIsUploadingImage(false);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageUrl('');
  };

  const handleSubmit = async () => {
    if (!church?.id || (!text.trim() && !imageUrl)) return;
    setIsSubmitting(true);
    try {
      await Parse.Cloud.run('createGroupPost', {
        churchId: church.id,
        groupId,
        text: text.trim() || undefined,
        imageUrl: imageUrl || undefined,
      });
      setText('');
      setImageUrl('');
      setImagePreview(null);
      onPostCreated?.();
      onClose();
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const hasContent = text.trim() || imageUrl;

  return (
    <>
      {/* Backdrop */}
      <Box position="fixed" inset={0} bg="blackAlpha.700" zIndex={1000} onClick={onClose} />

      {/* Sheet */}
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        bg="#1a1a1a"
        borderTopRadius="2xl"
        zIndex={1001}
        maxH="90vh"
        overflow="auto"
        pb="env(safe-area-inset-bottom)"
        animation="slideUp 0.3s ease-out"
        css={{
          '@keyframes slideUp': {
            from: { transform: 'translateY(100%)' },
            to: { transform: 'translateY(0)' },
          },
        }}
      >
        {/* Handle */}
        <Box display="flex" justifyContent="center" pt={3} pb={2}>
          <Box w={10} h={1} bg="whiteAlpha.300" borderRadius="full" />
        </Box>

        {/* Header */}
        <HStack px={4} py={3} justify="space-between" borderBottom="1px solid" borderColor="whiteAlpha.100">
          <Box as="button" p={2} onClick={onClose}>
            <X size={20} color="rgba(255,255,255,0.6)" />
          </Box>
          <Text fontSize="md" fontWeight="600" color="white">Post to {groupName}</Text>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg={hasContent && !isUploadingImage ? 'var(--church-primary)' : 'whiteAlpha.100'}
            opacity={hasContent && !isSubmitting && !isUploadingImage ? 1 : 0.5}
            onClick={handleSubmit}
            pointerEvents={!hasContent || isSubmitting || isUploadingImage ? 'none' : 'auto'}
          >
            {isSubmitting ? <Spinner size="sm" color="white" /> : <Send size={18} color="white" />}
          </Box>
        </HStack>

        {/* Content */}
        <VStack p={4} gap={4} align="stretch">
          <Textarea
            placeholder="What's on your mind?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            bg="whiteAlpha.50"
            border="1px solid"
            borderColor="whiteAlpha.100"
            borderRadius="xl"
            color="white"
            minH="120px"
            resize="none"
            px={4}
            py={3}
            _placeholder={{ color: 'whiteAlpha.400' }}
            _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
          />

          {/* Image preview */}
          {imagePreview && (
            <Box position="relative" borderRadius="xl" overflow="hidden">
              <img
                src={imagePreview}
                alt="Preview"
                style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }}
              />
              {isUploadingImage && (
                <Box position="absolute" inset={0} bg="blackAlpha.600" display="flex" alignItems="center" justifyContent="center">
                  <Spinner size="lg" color="white" />
                </Box>
              )}
              <Box
                as="button"
                position="absolute"
                top={2}
                right={2}
                p={2}
                bg="blackAlpha.600"
                borderRadius="full"
                onClick={handleRemoveImage}
              >
                <Trash2 size={16} color="white" />
              </Box>
            </Box>
          )}

          {/* Add image buttons */}
          {!imagePreview && (
            <HStack gap={3}>
              <Box
                as="button"
                flex={1}
                py={3}
                bg="whiteAlpha.50"
                borderRadius="xl"
                border="1px solid"
                borderColor="whiteAlpha.100"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={2}
                color="whiteAlpha.700"
                _hover={{ bg: 'whiteAlpha.100' }}
                onClick={handleTakePhoto}
              >
                <Camera size={18} />
                <Text fontSize="sm">Camera</Text>
              </Box>
              <Box
                as="button"
                flex={1}
                py={3}
                bg="whiteAlpha.50"
                borderRadius="xl"
                border="1px solid"
                borderColor="whiteAlpha.100"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={2}
                color="whiteAlpha.700"
                _hover={{ bg: 'whiteAlpha.100' }}
                onClick={handlePickFromGallery}
              >
                <ImagePlus size={18} />
                <Text fontSize="sm">Gallery</Text>
              </Box>
            </HStack>
          )}
        </VStack>
      </Box>
    </>
  );
}

