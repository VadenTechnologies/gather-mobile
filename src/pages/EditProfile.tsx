/**
 * Edit Profile Page
 * Edit display name, first name, last name, bio, and photo
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Input, Spinner } from '@chakra-ui/react';
import { ChevronLeft, User, Camera, Check, Image as ImageIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import Parse from 'parse';

export default function EditProfile() {
  const { profile, church, refreshUser } = useAuthStore();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(profile?.firstName || '');
  const [lastName, setLastName] = useState(profile?.lastName || '');
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState((profile as any)?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Photo upload state
  const [photoPreview, setPhotoPreview] = useState<string | null>(profile?.photoUrl || null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [pendingPhotoUrl, setPendingPhotoUrl] = useState<string | null>(null);

  // Upload image to Back4App
  const uploadImage = async (dataUrl: string): Promise<string | null> => {
    if (!church?.id) return null;

    try {
      const base64Data = dataUrl.split(',')[1];
      const mimeType = dataUrl.split(';')[0].split(':')[1] || 'image/jpeg';
      const extension = mimeType.split('/')[1] || 'jpg';
      const fileName = `profile_${Date.now()}.${extension}`;

      const result = await Parse.Cloud.run('uploadFile', {
        churchId: church.id,
        fileName,
        fileData: base64Data,
        fileType: mimeType,
        context: 'profiles',
      });

      return result.url;
    } catch (err) {
      console.error('Failed to upload image:', err);
      return null;
    }
  };

  // Take a photo with camera
  const handleTakePhoto = async () => {
    setShowImagePicker(false);
    try {
      const photo = await CapacitorCamera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (photo.dataUrl) {
        setPhotoPreview(photo.dataUrl);
        setIsUploadingPhoto(true);
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) {
          setPendingPhotoUrl(uploadedUrl);
        } else {
          setError('Failed to upload photo. Please try again.');
        }
        setIsUploadingPhoto(false);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setIsUploadingPhoto(false);
    }
  };

  // Pick from gallery
  const handlePickFromGallery = async () => {
    setShowImagePicker(false);
    try {
      const photo = await CapacitorCamera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });

      if (photo.dataUrl) {
        setPhotoPreview(photo.dataUrl);
        setIsUploadingPhoto(true);
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) {
          setPendingPhotoUrl(uploadedUrl);
        } else {
          setError('Failed to upload photo. Please try again.');
        }
        setIsUploadingPhoto(false);
      }
    } catch (err) {
      console.error('Gallery error:', err);
      setIsUploadingPhoto(false);
    }
  };

  const handleSave = async () => {
    if (!church?.id) return;
    if (isUploadingPhoto) return; // Wait for photo upload

    // Validate
    const finalDisplayName = displayName.trim() || `${firstName} ${lastName}`.trim() || 'Member';

    setIsSaving(true);
    setError('');

    try {
      await Parse.Cloud.run('updateMyProfile', {
        churchId: church.id,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: finalDisplayName,
        bio: bio.trim(),
        ...(pendingPhotoUrl && { photoUrl: pendingPhotoUrl }),
      });

      await refreshUser();
      navigate('/profile');
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-15%"
        left="-10%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.08}
        pointerEvents="none"
        filter="blur(40px)"
      />

      {/* Header */}
      <Box pt={14} px={4} pb={3}>
        <HStack justify="space-between" mb={4}>
          <Box
            as="button"
            p={2}
            ml={-2}
            color="rgba(255, 255, 255, 0.6)"
            onClick={() => navigate('/profile')}
          >
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="600" color="#f5f0eb">
            Edit Profile
          </Text>
          <Box
            as="button"
            p={2}
            color="var(--church-primary)"
            onClick={handleSave}
            opacity={isSaving ? 0.5 : 1}
            pointerEvents={isSaving ? 'none' : 'auto'}
          >
            {isSaving ? <Spinner size="sm" /> : <Check size={24} />}
          </Box>
        </HStack>
      </Box>

      {/* Content */}
      <VStack px={4} gap={6} align="stretch">
        {/* Avatar */}
        <VStack gap={3} align="center" py={4}>
          <Box
            position="relative"
            as="button"
            onClick={() => setShowImagePicker(true)}
            aria-disabled={isUploadingPhoto}
            _disabled={{ opacity: 0.6, pointerEvents: 'none' }}
          >
            <Box
              w="100px"
              h="100px"
              borderRadius="full"
              bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              overflow="hidden"
              position="relative"
            >
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt={displayName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <User size={44} color="white" />
              )}
              {/* Upload spinner overlay */}
              {isUploadingPhoto && (
                <Box
                  position="absolute"
                  inset={0}
                  bg="rgba(0, 0, 0, 0.5)"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Spinner size="md" color="white" />
                </Box>
              )}
            </Box>
            <Box
              position="absolute"
              bottom={0}
              right={0}
              w="32px"
              h="32px"
              borderRadius="full"
              bg="var(--church-primary)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              border="3px solid #0c0a0f"
            >
              <Camera size={14} color="white" />
            </Box>
          </Box>
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
            {isUploadingPhoto ? 'Uploading...' : 'Tap to change photo'}
          </Text>
        </VStack>

        {/* Error message */}
        {error && (
          <Box p={3} bg="rgba(239, 68, 68, 0.1)" borderRadius="xl">
            <Text color="#ef4444" fontSize="sm" textAlign="center">{error}</Text>
          </Box>
        )}

        {/* Form fields */}
        <VStack gap={4} align="stretch">
          <FormField label="First Name" value={firstName} onChange={setFirstName} />
          <FormField label="Last Name" value={lastName} onChange={setLastName} />
          <FormField 
            label="Display Name" 
            value={displayName} 
            onChange={setDisplayName}
            placeholder="How you appear to others"
          />
          <FormField
            label="Bio"
            value={bio}
            onChange={setBio}
            placeholder="Tell others about yourself..."
            multiline
          />
        </VStack>
      </VStack>

      {/* Image Source Picker Modal */}
      {showImagePicker && (
        <>
          <Box
            position="fixed"
            inset={0}
            bg="blackAlpha.500"
            zIndex={1100}
            onClick={() => setShowImagePicker(false)}
          />
          <Box
            position="fixed"
            bottom={0}
            left={0}
            right={0}
            bg="#1a1520"
            borderTopRadius="2xl"
            zIndex={1101}
            p={4}
            pb="calc(env(safe-area-inset-bottom, 0px) + 16px)"
          >
            <VStack gap={2} align="stretch">
              <Text fontSize="sm" color="whiteAlpha.500" textAlign="center" mb={2}>
                Choose image source
              </Text>
              <Box
                as="button"
                p={4}
                bg="whiteAlpha.50"
                borderRadius="xl"
                border="1px solid"
                borderColor="whiteAlpha.100"
                onClick={handleTakePhoto}
                _hover={{ bg: 'whiteAlpha.100' }}
              >
                <HStack gap={3}>
                  <Camera size={24} color="var(--church-primary)" />
                  <Text color="white" fontSize="md" fontWeight="500">
                    Take a Photo
                  </Text>
                </HStack>
              </Box>
              <Box
                as="button"
                p={4}
                bg="whiteAlpha.50"
                borderRadius="xl"
                border="1px solid"
                borderColor="whiteAlpha.100"
                onClick={handlePickFromGallery}
                _hover={{ bg: 'whiteAlpha.100' }}
              >
                <HStack gap={3}>
                  <ImageIcon size={24} color="var(--church-primary)" />
                  <Text color="white" fontSize="md" fontWeight="500">
                    Choose from Gallery
                  </Text>
                </HStack>
              </Box>
              <Box
                as="button"
                p={3}
                onClick={() => setShowImagePicker(false)}
              >
                <Text color="whiteAlpha.500" fontSize="sm" textAlign="center">
                  Cancel
                </Text>
              </Box>
            </VStack>
          </Box>
        </>
      )}
    </Box>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}

function FormField({ label, value, onChange, placeholder, multiline }: FormFieldProps) {
  return (
    <VStack align="stretch" gap={2}>
      <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase">
        {label}
      </Text>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          style={{
            padding: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            color: '#f5f0eb',
            fontSize: '14px',
            resize: 'none',
            width: '100%',
            outline: 'none',
          }}
        />
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          p={4}
          h="auto"
          bg="rgba(255, 255, 255, 0.03)"
          border="1px solid rgba(255, 255, 255, 0.08)"
          borderRadius="xl"
          color="#f5f0eb"
          fontSize="sm"
          _placeholder={{ color: 'rgba(255, 255, 255, 0.3)' }}
          _focus={{
            outline: 'none',
            borderColor: 'var(--church-primary)',
            bg: 'rgba(255, 255, 255, 0.05)'
          }}
        />
      )}
    </VStack>
  );
}

