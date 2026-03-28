/**
 * Public Profile Page
 * View another user's profile with their posts and groups
 */

import { useState, useEffect, useRef } from 'react';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { ChevronLeft, User, Users, Shield, Crown, MessageCircle, UserPlus, UserCheck, Clock, Lock, MoreVertical, Flag } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { usePublicProfile, useSendFriendRequest, useFriendCount } from '@/hooks/useSocial';
import Parse from 'parse';
import PostCard from '@/components/feed/PostCard';
import ReportSheet from '@/components/reports/ReportSheet';

type TabType = 'posts' | 'groups';

interface ProfileGroup {
  id: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  memberCount: number;
  role: string;
}

interface ProfilePost {
  id: string;
  type: 'church' | 'group';
  postType: string;
  text?: string;
  title?: string;
  imageUrl?: string;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
  groupId?: string;
  groupName?: string;
}

export default function PublicProfile() {
  const { profileId } = useParams<{ profileId: string }>();
  const { church, profile: myProfile } = useAuthStore();
  const navigate = useNavigate();

  const [groups] = useState<ProfileGroup[]>([]);
  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [stats, setStats] = useState({ postCount: 0, groupCount: 0 });
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [showMenu, setShowMenu] = useState(false);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Use the new hook for profile data with privacy checks
  const { data: profile, isLoading } = usePublicProfile(profileId || '');
  const { data: friendCount = 0 } = useFriendCount(profileId);
  const sendFriendRequest = useSendFriendRequest();

  // Check if viewing own profile
  const isOwnProfile = myProfile?.id === profileId;

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  useEffect(() => {
    if (isOwnProfile) {
      navigate('/profile', { replace: true });
      return;
    }
    loadProfileContent();
  }, [profileId, church?.id, isOwnProfile]);

  // Load posts and groups separately (these need privacy checks too)
  const loadProfileContent = async () => {
    if (!church?.id || !profileId) return;

    try {
      const result = await Parse.Cloud.run('getUserPosts', {
        churchId: church.id,
        profileId,
        limit: 20
      });
      setPosts(result.posts || []);
      setStats(prev => ({ ...prev, postCount: result.posts?.length || 0 }));
    } catch (error) {
      console.error('Failed to load profile content:', error);
    }
  };

  const handleSendFriendRequest = async () => {
    if (!profileId) return;
    try {
      await sendFriendRequest.mutateAsync(profileId);
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  const displayName = profile?.displayName ||
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
    'Member';

  if (isLoading) {
    return (
      <Box minH="100vh" bg="#0c0a0f" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="lg" color="var(--church-primary)" />
          <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">Loading profile...</Text>
        </VStack>
      </Box>
    );
  }

  if (!profile) {
    return (
      <Box minH="100vh" bg="#0c0a0f" pt={14} px={4}>
        <Box as="button" p={2} ml={-2} color="rgba(255, 255, 255, 0.6)" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </Box>
        <VStack gap={4} pt={20}>
          <Text color="rgba(255, 255, 255, 0.5)">Profile not found</Text>
        </VStack>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden" pb={24}>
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
        <HStack justify="space-between">
          <Box as="button" p={2} ml={-2} color="rgba(255, 255, 255, 0.6)" onClick={() => navigate(-1)}>
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="600" color="#f5f0eb">Profile</Text>
          {/* More menu */}
          <Box position="relative" ref={menuRef}>
            <Box
              as="button"
              p={2}
              color="rgba(255, 255, 255, 0.6)"
              onClick={() => setShowMenu(!showMenu)}
            >
              <MoreVertical size={20} />
            </Box>

            {showMenu && (
              <Box
                position="absolute"
                top="100%"
                right={0}
                mt={1}
                minW="140px"
                bg="#1a1a1f"
                borderRadius="xl"
                border="1px solid rgba(255, 255, 255, 0.1)"
                boxShadow="0 8px 32px rgba(0, 0, 0, 0.4)"
                overflow="hidden"
                zIndex={100}
              >
                <Box
                  as="button"
                  w="100%"
                  px={4}
                  py={3}
                  display="flex"
                  alignItems="center"
                  gap={2}
                  color="#f56565"
                  fontSize="sm"
                  fontWeight="500"
                  transition="all 0.2s"
                  _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
                  onClick={() => {
                    setShowMenu(false);
                    setShowReportSheet(true);
                  }}
                >
                  <Flag size={16} />
                  Report User
                </Box>
              </Box>
            )}
          </Box>
        </HStack>
      </Box>

      {/* Profile Header */}
      <VStack px={4} gap={4} align="center" pt={4}>
        {/* Avatar */}
        <Box position="relative">
          <Box
            w="100px"
            h="100px"
            borderRadius="full"
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            p="3px"
          >
            <Box w="full" h="full" borderRadius="full" bg="#0c0a0f" overflow="hidden" display="flex" alignItems="center" justifyContent="center">
              {profile.photoUrl ? (
                <img src={profile.photoUrl} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <User size={44} color="rgba(255, 255, 255, 0.4)" />
              )}
            </Box>
          </Box>
        </Box>

        {/* Name & Role */}
        <VStack gap={1}>
          <HStack gap={2}>
            <Text fontSize="xl" fontWeight="700" color="#f5f0eb">
              {displayName}
            </Text>
            {profile.role === 'admin' && (
              <HStack gap={1} px={2} py={0.5} bg="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" borderRadius="full">
                <Crown size={12} color="white" />
                <Text fontSize="xs" fontWeight="600" color="white">Admin</Text>
              </HStack>
            )}
            {(profile.role === 'leader' || profile.role === 'leadership') && (
              <HStack gap={1} px={2} py={0.5} bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)" borderRadius="full">
                <Shield size={12} color="white" />
                <Text fontSize="xs" fontWeight="600" color="white">
                  {profile.role === 'leadership' ? 'Leadership' : 'Leader'}
                </Text>
              </HStack>
            )}
          </HStack>
          {profile.bio && (
            <Text color="rgba(255, 255, 255, 0.6)" fontSize="sm" textAlign="center" maxW="280px" lineHeight="1.5">
              {profile.bio}
            </Text>
          )}
          <Box mt={1} px={3} py={1} bg="rgba(255, 255, 255, 0.05)" borderRadius="full" border="1px solid rgba(255, 255, 255, 0.08)">
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)">{church?.name}</Text>
          </Box>
        </VStack>

        {/* Action Buttons */}
        <HStack gap={3} mt={3}>
          {/* Friend Button */}
          {profile.friendshipStatus === 'friends' ? (
            <Box
              px={4}
              py={2.5}
              bg="rgba(255, 255, 255, 0.06)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.1)"
              color="#f5f0eb"
              fontSize="sm"
              fontWeight="500"
              display="flex"
              alignItems="center"
              gap={2}
            >
              <UserCheck size={16} />
              Friends
            </Box>
          ) : profile.friendshipStatus === 'request_sent' ? (
            <Box
              px={4}
              py={2.5}
              bg="rgba(255, 255, 255, 0.06)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.1)"
              color="rgba(255, 255, 255, 0.5)"
              fontSize="sm"
              fontWeight="500"
              display="flex"
              alignItems="center"
              gap={2}
            >
              <Clock size={16} />
              Request Sent
            </Box>
          ) : profile.friendshipStatus === 'request_received' ? (
            <Box
              as="button"
              px={4}
              py={2.5}
              bg="var(--church-primary)"
              borderRadius="xl"
              color="white"
              fontSize="sm"
              fontWeight="500"
              display="flex"
              alignItems="center"
              gap={2}
              onClick={() => navigate('/profile?tab=friends')}
            >
              <UserPlus size={16} />
              Accept Request
            </Box>
          ) : (
            <Box
              as="button"
              px={4}
              py={2.5}
              bg="rgba(255, 255, 255, 0.06)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.1)"
              color="#f5f0eb"
              fontSize="sm"
              fontWeight="500"
              display="flex"
              alignItems="center"
              gap={2}
              onClick={handleSendFriendRequest}
              opacity={sendFriendRequest.isPending ? 0.5 : 1}
              pointerEvents={sendFriendRequest.isPending ? 'none' : 'auto'}
            >
              <UserPlus size={16} />
              Add Friend
            </Box>
          )}

          {/* Message Button */}
          {profile.canMessage ? (
            <Box
              as="button"
              px={4}
              py={2.5}
              bg="var(--church-primary)"
              borderRadius="xl"
              color="white"
              fontSize="sm"
              fontWeight="500"
              display="flex"
              alignItems="center"
              gap={2}
              onClick={() => navigate(`/messages/new?profileId=${profileId}`)}
            >
              <MessageCircle size={16} />
              Message
            </Box>
          ) : (
            <Box
              px={4}
              py={2.5}
              bg="rgba(255, 255, 255, 0.03)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.06)"
              color="rgba(255, 255, 255, 0.3)"
              fontSize="sm"
              fontWeight="500"
              display="flex"
              alignItems="center"
              gap={2}
              title="This user has restricted messaging"
            >
              <Lock size={16} />
              Message
            </Box>
          )}
        </HStack>

        {/* Stats */}
        <HStack gap={6} mt={3}>
          <VStack gap={0}>
            <Text fontSize="lg" fontWeight="700" color="#f5f0eb">{stats.postCount}</Text>
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">Posts</Text>
          </VStack>
          <VStack gap={0}>
            <Text fontSize="lg" fontWeight="700" color="#f5f0eb">{friendCount}</Text>
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">Friends</Text>
          </VStack>
        </HStack>

        {/* Relationship Badges */}
        {(profile.isFriend || profile.isFamily) && (
          <HStack gap={2} mt={2}>
            {profile.isFriend && (
              <Box px={3} py={1} bg="rgba(var(--church-primary-rgb), 0.1)" borderRadius="full">
                <Text fontSize="xs" color="var(--church-primary)" fontWeight="500">Friend</Text>
              </Box>
            )}
            {profile.isFamily && (
              <Box px={3} py={1} bg="rgba(236, 72, 153, 0.1)" borderRadius="full">
                <Text fontSize="xs" color="#ec4899" fontWeight="500">Family</Text>
              </Box>
            )}
          </HStack>
        )}
      </VStack>

      {/* Tabs */}
      <HStack gap={0} mt={6} px={4} borderBottom="1px solid rgba(255, 255, 255, 0.06)">
        <TabButton label="Posts" isActive={activeTab === 'posts'} onClick={() => setActiveTab('posts')} />
        <TabButton label="Groups" isActive={activeTab === 'groups'} onClick={() => setActiveTab('groups')} />
      </HStack>

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <VStack px={4} pt={4} gap={4} align="stretch">
          {posts.length === 0 ? (
            <VStack py={12} gap={2}>
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm">No posts yet</Text>
            </VStack>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={{
                  id: post.id,
                  postType: post.postType as any,
                  text: post.text,
                  title: post.title,
                  imageUrl: post.imageUrl,
                  author: {
                    id: profile.id,
                    firstName: profile.firstName,
                    lastName: profile.lastName,
                    photoUrl: profile.photoUrl ?? undefined,
                  },
                  likeCount: post.likeCount,
                  commentCount: post.commentCount,
                  publishedAt: post.publishedAt,
                  visibility: 'public',
                  status: 'published',
                  isPinned: false,
                  createdAt: post.publishedAt,
                }}
                onComment={() => {}}
                onShare={() => {}}
              />
            ))
          )}
        </VStack>
      )}

      {activeTab === 'groups' && (
        <VStack px={4} pt={4} gap={3} align="stretch">
          {groups.length === 0 ? (
            <VStack py={12} gap={2}>
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm">Not a member of any public groups</Text>
            </VStack>
          ) : (
            groups.map((group) => (
              <Box
                key={group.id}
                as="button"
                p={4}
                bg="rgba(255, 255, 255, 0.03)"
                borderRadius="xl"
                border="1px solid rgba(255, 255, 255, 0.06)"
                display="flex"
                alignItems="center"
                gap={3}
                onClick={() => navigate(`/groups/${group.id}`)}
                textAlign="left"
              >
                <Box
                  w="50px"
                  h="50px"
                  borderRadius="lg"
                  bg="rgba(255, 255, 255, 0.05)"
                  overflow="hidden"
                  flexShrink={0}
                >
                  {group.coverImageUrl ? (
                    <img src={group.coverImageUrl} alt={group.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Box w="full" h="full" display="flex" alignItems="center" justifyContent="center">
                      <Users size={20} color="rgba(255, 255, 255, 0.3)" />
                    </Box>
                  )}
                </Box>
                <VStack align="start" gap={0} flex={1}>
                  <Text fontSize="sm" fontWeight="500" color="#f5f0eb">{group.name}</Text>
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">{group.memberCount} members</Text>
                </VStack>
              </Box>
            ))
          )}
        </VStack>
      )}

      {/* Report Sheet */}
      <ReportSheet
        isOpen={showReportSheet}
        onClose={() => setShowReportSheet(false)}
        targetType="profile"
        targetId={profileId || ''}
        targetLabel="this user"
      />
    </Box>
  );
}

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function TabButton({ label, isActive, onClick }: TabButtonProps) {
  return (
    <Box
      as="button"
      flex={1}
      py={3}
      color={isActive ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.4)'}
      fontSize="sm"
      fontWeight="500"
      borderBottom={isActive ? '2px solid var(--church-primary)' : '2px solid transparent'}
      transition="all 0.2s"
      onClick={onClick}
    >
      {label}
    </Box>
  );
}

