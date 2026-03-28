/**
 * EventComposer Component
 * Bottom sheet for creating group events (leaders only)
 */

import { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Input,
  Textarea,
  Spinner,
} from '@chakra-ui/react';
import { X, Send, Calendar, MapPin, Clock, Camera, ImagePlus, Trash2 } from 'lucide-react';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useAuthStore } from '@/store/authStore';
import Parse from 'parse';

interface EventComposerProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupName: string;
  onEventCreated?: () => void;
}

export default function EventComposer({
  isOpen,
  onClose,
  groupId,
  groupName,
  onEventCreated,
}: EventComposerProps) {
  const { church } = useAuthStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadImage = async (dataUrl: string): Promise<string | null> => {
    try {
      const base64Data = dataUrl.split(',')[1];
      const file = new Parse.File('event-poster.jpg', { base64: base64Data }, 'image/jpeg');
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
        setPosterPreview(photo.dataUrl);
        setIsUploadingPoster(true);
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) setPosterUrl(uploadedUrl);
        setIsUploadingPoster(false);
      }
    } catch (error) {
      console.error('Camera error:', error);
      setIsUploadingPoster(false);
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
        setPosterPreview(photo.dataUrl);
        setIsUploadingPoster(true);
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) setPosterUrl(uploadedUrl);
        setIsUploadingPoster(false);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      setIsUploadingPoster(false);
    }
  };

  const handleRemovePoster = () => {
    setPosterPreview(null);
    setPosterUrl('');
  };

  const handleSubmit = async () => {
    if (!church?.id || !title.trim() || !eventDate || !eventTime) return;

    // Combine date and time
    const dateTimeString = `${eventDate}T${eventTime}:00`;
    const eventDateTime = new Date(dateTimeString);

    if (isNaN(eventDateTime.getTime())) {
      console.error('Invalid date/time');
      return;
    }

    setIsSubmitting(true);
    try {
      await Parse.Cloud.run('createGroupEvent', {
        churchId: church.id,
        groupId,
        title: title.trim(),
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        eventDate: eventDateTime.toISOString(),
        posterUrl: posterUrl || undefined,
      });
      // Reset form
      setTitle('');
      setDescription('');
      setLocation('');
      setEventDate('');
      setEventTime('');
      setPosterUrl('');
      setPosterPreview(null);
      onEventCreated?.();
      onClose();
    } catch (error) {
      console.error('Failed to create event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isValid = title.trim() && eventDate && eventTime && !isUploadingPoster;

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
          '@keyframes slideUp': { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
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
          <Text fontSize="md" fontWeight="600" color="white">New Event in {groupName}</Text>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg={isValid ? 'var(--church-primary)' : 'whiteAlpha.100'}
            opacity={isValid && !isSubmitting ? 1 : 0.5}
            onClick={handleSubmit}
            pointerEvents={!isValid || isSubmitting ? 'none' : 'auto'}
          >
            {isSubmitting ? <Spinner size="sm" color="white" /> : <Send size={18} color="white" />}
          </Box>
        </HStack>

        {/* Content */}
        <VStack p={4} gap={4} align="stretch">
          {/* Title */}
          <Input
            placeholder="Event title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            bg="whiteAlpha.50"
            border="1px solid"
            borderColor="whiteAlpha.100"
            borderRadius="xl"
            color="white"
            px={4}
            py={3}
            _placeholder={{ color: 'whiteAlpha.400' }}
            _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
          />

          {/* Description */}
          <Textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            bg="whiteAlpha.50"
            border="1px solid"
            borderColor="whiteAlpha.100"
            borderRadius="xl"
            color="white"
            minH="80px"
            resize="none"
            px={4}
            py={3}
            _placeholder={{ color: 'whiteAlpha.400' }}
            _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
          />

          {/* Date & Time */}
          <HStack gap={3}>
            <Box flex={1} position="relative">
              <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" zIndex={1} pointerEvents="none">
                <Calendar size={18} color="rgba(255,255,255,0.4)" />
              </Box>
              <Input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                pl={10}
                pr={4}
                py={3}
                bg="whiteAlpha.50"
                border="1px solid"
                borderColor="whiteAlpha.100"
                borderRadius="xl"
                color="white"
                _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
                css={{ colorScheme: 'dark' }}
              />
            </Box>
            <Box flex={1} position="relative">
              <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" zIndex={1} pointerEvents="none">
                <Clock size={18} color="rgba(255,255,255,0.4)" />
              </Box>
              <Input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                pl={10}
                pr={4}
                py={3}
                bg="whiteAlpha.50"
                border="1px solid"
                borderColor="whiteAlpha.100"
                borderRadius="xl"
                color="white"
                _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
                css={{ colorScheme: 'dark' }}
              />
            </Box>
          </HStack>

          {/* Location */}
          <Box position="relative">
            <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" zIndex={1} pointerEvents="none">
              <MapPin size={18} color="rgba(255,255,255,0.4)" />
            </Box>
            <Input
              placeholder="Location (optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              pl={10}
              pr={4}
              py={3}
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
              borderRadius="xl"
              color="white"
              _placeholder={{ color: 'whiteAlpha.400' }}
              _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
            />
          </Box>

          {/* Poster image */}
          {posterPreview ? (
            <Box position="relative" borderRadius="xl" overflow="hidden">
              <img src={posterPreview} alt="Poster" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} />
              {isUploadingPoster && (
                <Box position="absolute" inset={0} bg="blackAlpha.600" display="flex" alignItems="center" justifyContent="center">
                  <Spinner size="lg" color="white" />
                </Box>
              )}
              <Box as="button" position="absolute" top={2} right={2} p={2} bg="blackAlpha.600" borderRadius="full" onClick={handleRemovePoster}>
                <Trash2 size={16} color="white" />
              </Box>
            </Box>
          ) : (
            <HStack gap={3}>
              <Box as="button" flex={1} py={3} bg="whiteAlpha.50" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100" display="flex" alignItems="center" justifyContent="center" gap={2} color="whiteAlpha.700" _hover={{ bg: 'whiteAlpha.100' }} onClick={handleTakePhoto}>
                <Camera size={18} />
                <Text fontSize="sm">Add Poster</Text>
              </Box>
              <Box as="button" flex={1} py={3} bg="whiteAlpha.50" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100" display="flex" alignItems="center" justifyContent="center" gap={2} color="whiteAlpha.700" _hover={{ bg: 'whiteAlpha.100' }} onClick={handlePickFromGallery}>
                <ImagePlus size={18} />
                <Text fontSize="sm">From Gallery</Text>
              </Box>
            </HStack>
          )}
        </VStack>
      </Box>
    </>
  );
}

