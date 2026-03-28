/**
 * PostComposer Component
 * Bottom sheet for creating posts to main feed (admin/leadership) or groups (all members)
 */

import { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Textarea,
  Input,
  Spinner,
} from '@chakra-ui/react';
import {
  X,
  ChevronDown,
  Type,
  Image as ImageIcon,
  Link,
  FileText,
  Send,
  Globe,
  Users,
  Check,
  Camera,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useAuthStore } from '@/store/authStore';
import type { PostType, PostDestination, GroupMembership } from '@/types';
import Parse from 'parse';

interface PostComposerProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: () => void;
}

const POST_TYPES: { type: PostType; icon: typeof Type; label: string }[] = [
  { type: 'text', icon: Type, label: 'Text' },
  { type: 'media', icon: ImageIcon, label: 'Photo' },
  { type: 'link', icon: Link, label: 'Link' },
  { type: 'article', icon: FileText, label: 'Article' },
];

export default function PostComposer({ isOpen, onClose, onPostCreated }: PostComposerProps) {
  const { profile, church } = useAuthStore();
  
  const [postType, setPostType] = useState<PostType>('text');
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDestinationPicker, setShowDestinationPicker] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [destination, setDestination] = useState<PostDestination>({ type: 'mainFeed' });
  const [myGroups, setMyGroups] = useState<GroupMembership[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  // Check if user can post to main feed (admin or leader only)
  const canPostToMainFeed = profile?.role === 'admin' || profile?.role === 'leader';

  // Fetch user's groups on mount
  useEffect(() => {
    if (isOpen && church?.id) {
      fetchMyGroups();
    }
  }, [isOpen, church?.id]);

  // Set default destination based on role
  useEffect(() => {
    if (!canPostToMainFeed && myGroups.length > 0) {
      setDestination({ type: 'group', groupId: myGroups[0].groupId, groupName: myGroups[0].groupName });
    } else if (canPostToMainFeed) {
      setDestination({ type: 'mainFeed' });
    }
  }, [canPostToMainFeed, myGroups]);

  const fetchMyGroups = async () => {
    if (!church?.id) return;
    setLoadingGroups(true);
    try {
      const result = await Parse.Cloud.run('getMyGroups', { churchId: church.id });
      const groups: GroupMembership[] = (result.groups || []).map((g: any) => ({
        groupId: g.id,
        groupName: g.name,
        role: g.memberRole || 'member',
      }));
      setMyGroups(groups);
    } catch (error) {
      console.error('Failed to fetch groups:', error);
    } finally {
      setLoadingGroups(false);
    }
  };

  // Upload image to Back4App
  const uploadImage = async (dataUrl: string) => {
    if (!church?.id) return null;

    try {
      // Extract base64 data (remove the data:image/...;base64, prefix)
      const base64Data = dataUrl.split(',')[1];
      const mimeType = dataUrl.split(';')[0].split(':')[1] || 'image/jpeg';
      const extension = mimeType.split('/')[1] || 'jpg';
      const fileName = `post_image_${Date.now()}.${extension}`;

      const result = await Parse.Cloud.run('uploadFile', {
        churchId: church.id,
        fileName,
        fileData: base64Data,
        fileType: mimeType,
        context: 'posts',
      });

      return result.url;
    } catch (error) {
      console.error('Failed to upload image:', error);
      return null;
    }
  };

  // Take a photo with camera
  const handleTakePhoto = async () => {
    setShowImagePicker(false);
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
        // Upload to Back4App and get the URL
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) {
          setImageUrl(uploadedUrl);
        }
        setIsUploadingImage(false);
      }
    } catch (error) {
      console.error('Camera error:', error);
      setIsUploadingImage(false);
    }
  };

  // Pick from gallery
  const handlePickFromGallery = async () => {
    setShowImagePicker(false);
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
        // Upload to Back4App and get the URL
        const uploadedUrl = await uploadImage(photo.dataUrl);
        if (uploadedUrl) {
          setImageUrl(uploadedUrl);
        }
        setIsUploadingImage(false);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      setIsUploadingImage(false);
    }
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageUrl('');
  };

  const handleSubmit = async () => {
    if (isSubmitting || !church?.id) return;
    
    // Validate content
    const hasContent = text.trim() || imageUrl || linkUrl;
    if (!hasContent) return;

    setIsSubmitting(true);
    try {
      if (destination.type === 'mainFeed') {
        // Create church post (admin/leadership only)
        await Parse.Cloud.run('createChurchPost', {
          churchId: church.id,
          postType,
          text: text.trim() || undefined,
          title: title.trim() || undefined,
          imageUrl: imageUrl || undefined,
          linkUrl: linkUrl || undefined,
          visibility: 'public',
          status: 'published',
        });
      } else {
        // Create group post
        await Parse.Cloud.run('createGroupPost', {
          churchId: church.id,
          groupId: destination.groupId,
          type: postType === 'media' ? 'image' : 'text',
          text: text.trim() || undefined,
          imageUrl: imageUrl || undefined,
        });
      }

      // Reset form
      setText('');
      setTitle('');
      setLinkUrl('');
      setImageUrl('');
      setImagePreview(null);
      setPostType('text');

      onPostCreated?.();
      onClose();
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDestinationLabel = () => {
    if (destination.type === 'mainFeed') return 'Main Feed';
    return destination.groupName;
  };

  if (!isOpen) return null;

  const hasContent = text.trim() || imageUrl || linkUrl;

  return (
    <>
      {/* Backdrop */}
      <Box
        position="fixed"
        inset={0}
        bg="blackAlpha.700"
        zIndex={1000}
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        bg="#1a1520"
        borderTopRadius="2xl"
        zIndex={1001}
        maxH="85vh"
        overflow="auto"
        className="safe-area-bottom"
      >
        {/* Handle */}
        <Box pt={2} pb={1} display="flex" justifyContent="center">
          <Box w="36px" h="4px" borderRadius="full" bg="whiteAlpha.300" />
        </Box>

        {/* Header */}
        <HStack px={4} py={3} justify="space-between" borderBottom="1px solid" borderColor="whiteAlpha.100">
          <Box as="button" p={2} onClick={onClose}>
            <X size={20} color="rgba(255,255,255,0.6)" />
          </Box>
          <Text fontSize="md" fontWeight="600" color="white">
            New Post
          </Text>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg={hasContent && !isUploadingImage ? 'var(--church-primary)' : 'whiteAlpha.100'}
            opacity={hasContent && !isSubmitting && !isUploadingImage ? 1 : 0.5}
            onClick={handleSubmit}
            aria-disabled={!hasContent || isSubmitting || isUploadingImage}
            pointerEvents={!hasContent || isSubmitting || isUploadingImage ? 'none' : 'auto'}
          >
            {isSubmitting ? (
              <Spinner size="sm" color="white" />
            ) : (
              <Send size={18} color="white" />
            )}
          </Box>
        </HStack>

        <VStack px={4} py={4} gap={4} align="stretch">
          {/* Destination Picker */}
          <Box>
            <Text fontSize="xs" color="whiteAlpha.500" mb={2} textTransform="uppercase" fontWeight="600">
              Post to
            </Text>
            <Box
              as="button"
              w="100%"
              p={3}
              bg="whiteAlpha.50"
              borderRadius="xl"
              border="1px solid"
              borderColor="whiteAlpha.100"
              onClick={() => setShowDestinationPicker(!showDestinationPicker)}
            >
              <HStack justify="space-between">
                <HStack gap={2}>
                  {destination.type === 'mainFeed' ? (
                    <Globe size={18} color="var(--church-primary)" />
                  ) : (
                    <Users size={18} color="var(--church-primary)" />
                  )}
                  <Text color="white" fontSize="sm" fontWeight="500">
                    {getDestinationLabel()}
                  </Text>
                </HStack>
                <ChevronDown size={18} color="rgba(255,255,255,0.5)" />
              </HStack>
            </Box>

            {/* Destination Options */}
            {showDestinationPicker && (
              <VStack mt={2} p={2} bg="whiteAlpha.50" borderRadius="xl" gap={1} align="stretch">
                {canPostToMainFeed && (
                  <HStack
                    as="button"
                    p={3}
                    borderRadius="lg"
                    bg={destination.type === 'mainFeed' ? 'whiteAlpha.100' : 'transparent'}
                    onClick={() => {
                      setDestination({ type: 'mainFeed' });
                      setShowDestinationPicker(false);
                    }}
                  >
                    <Globe size={18} color="var(--church-primary)" />
                    <Text color="white" fontSize="sm" flex={1} textAlign="left">Main Feed</Text>
                    {destination.type === 'mainFeed' && <Check size={16} color="var(--church-primary)" />}
                  </HStack>
                )}
                {loadingGroups ? (
                  <HStack p={3} justify="center">
                    <Spinner size="sm" color="whiteAlpha.500" />
                  </HStack>
                ) : myGroups.length > 0 ? (
                  myGroups.map((group) => (
                    <HStack
                      key={group.groupId}
                      as="button"
                      p={3}
                      borderRadius="lg"
                      bg={destination.type === 'group' && destination.groupId === group.groupId ? 'whiteAlpha.100' : 'transparent'}
                      onClick={() => {
                        setDestination({ type: 'group', groupId: group.groupId, groupName: group.groupName });
                        setShowDestinationPicker(false);
                      }}
                    >
                      <Users size={18} color="rgba(255,255,255,0.5)" />
                      <Text color="white" fontSize="sm" flex={1} textAlign="left">{group.groupName}</Text>
                      {destination.type === 'group' && destination.groupId === group.groupId && (
                        <Check size={16} color="var(--church-primary)" />
                      )}
                    </HStack>
                  ))
                ) : (
                  <Text color="whiteAlpha.400" fontSize="sm" p={3} textAlign="center">
                    No groups joined yet
                  </Text>
                )}
              </VStack>
            )}
          </Box>

          {/* Post Type Selector (only for main feed) */}
          {destination.type === 'mainFeed' && (
            <Box>
              <Text fontSize="xs" color="whiteAlpha.500" mb={2} textTransform="uppercase" fontWeight="600">
                Post Type
              </Text>
              <HStack gap={2}>
                {POST_TYPES.map(({ type, icon: Icon, label }) => (
                  <Box
                    key={type}
                    as="button"
                    flex={1}
                    p={3}
                    borderRadius="xl"
                    bg={postType === type ? 'var(--church-primary)' : 'whiteAlpha.50'}
                    border="1px solid"
                    borderColor={postType === type ? 'var(--church-primary)' : 'whiteAlpha.100'}
                    onClick={() => setPostType(type)}
                    transition="all 0.2s"
                  >
                    <VStack gap={1}>
                      <Icon size={18} color={postType === type ? 'white' : 'rgba(255,255,255,0.5)'} />
                      <Text fontSize="xs" color={postType === type ? 'white' : 'whiteAlpha.600'}>
                        {label}
                      </Text>
                    </VStack>
                  </Box>
                ))}
              </HStack>
            </Box>
          )}

          {/* Title (for article type) */}
          {postType === 'article' && destination.type === 'mainFeed' && (
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
              borderRadius="xl"
              color="white"
              fontSize="md"
              fontWeight="600"
              px={4}
              py={3}
              h="auto"
              _placeholder={{ color: 'whiteAlpha.400' }}
              _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'none' }}
            />
          )}

          {/* Main Text Area */}
          <Textarea
            placeholder={postType === 'article' ? 'Write your article...' : "What's on your mind?"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            bg="whiteAlpha.50"
            border="1px solid"
            borderColor="whiteAlpha.100"
            borderRadius="xl"
            color="white"
            fontSize="sm"
            minH="120px"
            px={4}
            py={3}
            resize="none"
            _placeholder={{ color: 'whiteAlpha.400' }}
            _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'none' }}
          />

          {/* Link URL (for link type) */}
          {postType === 'link' && destination.type === 'mainFeed' && (
            <Input
              placeholder="Paste a link URL"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
              borderRadius="xl"
              color="white"
              fontSize="sm"
              px={4}
              py={3}
              h="auto"
              _placeholder={{ color: 'whiteAlpha.400' }}
              _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'none' }}
            />
          )}

          {/* Image Picker (for media type or group posts) */}
          {(postType === 'media' || destination.type === 'group') && (
            <Box>
              {imagePreview ? (
                /* Image Preview */
                <Box position="relative" borderRadius="xl" overflow="hidden">
                  <img
                    src={imagePreview}
                    alt="Selected"
                    style={{
                      width: '100%',
                      maxHeight: '200px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      opacity: isUploadingImage ? 0.5 : 1,
                    }}
                  />
                  {/* Uploading overlay */}
                  {isUploadingImage && (
                    <Box
                      position="absolute"
                      inset={0}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      bg="blackAlpha.500"
                      borderRadius="xl"
                    >
                      <VStack gap={2}>
                        <Spinner size="md" color="white" />
                        <Text color="white" fontSize="sm">Uploading...</Text>
                      </VStack>
                    </Box>
                  )}
                  {/* Remove button (only show when not uploading) */}
                  {!isUploadingImage && (
                    <Box
                      as="button"
                      position="absolute"
                      top={2}
                      right={2}
                      p={2}
                      borderRadius="full"
                      bg="blackAlpha.700"
                      onClick={handleRemoveImage}
                    >
                      <Trash2 size={16} color="white" />
                    </Box>
                  )}
                </Box>
              ) : (
                /* Add Image Button */
                <Box
                  as="button"
                  w="100%"
                  p={4}
                  bg="whiteAlpha.50"
                  borderRadius="xl"
                  border="2px dashed"
                  borderColor="whiteAlpha.200"
                  onClick={() => setShowImagePicker(true)}
                  transition="all 0.2s"
                  _hover={{ borderColor: 'var(--church-primary)', bg: 'whiteAlpha.100' }}
                >
                  <VStack gap={2}>
                    <ImagePlus size={32} color="rgba(255,255,255,0.4)" />
                    <Text color="whiteAlpha.600" fontSize="sm">
                      Add a photo
                    </Text>
                  </VStack>
                </Box>
              )}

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
                    className="safe-area-bottom"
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
          )}
        </VStack>

        {/* Safe area padding */}
        <Box h="20px" />
      </Box>
    </>
  );
}
