/**
 * Profile Tab
 * Social media style profile page with posts, groups, friends, and family
 */

import { useState, useEffect } from 'react';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { Settings, User, Users, Pencil, UsersRound, Heart, Shield as ShieldIcon, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useMyGroups } from '@/hooks/useGroups';
import { useFriendCount } from '@/hooks/useSocial';
import Parse from 'parse';
import PostCard from '@/components/feed/PostCard';
import FriendsTab from '@/components/social/FriendsTab';
import FamilyTab from '@/components/social/FamilyTab';
import PrayerButton from '@/components/PrayerButton';

type TabType = 'posts' | 'groups' | 'friends' | 'family';

interface UserPost {
  id: string;
  type: 'church' | 'group';
  postType: string;
  text?: string;
  title?: string;
  imageUrl?: string;
  author: {
    id: string;
    firstName?: string;
    lastName?: string;
    photoUrl?: string;
  };
  group?: {
    id: string;
    name: string;
  };
  likeCount: number;
  commentCount: number;
  publishedAt: string;
}

export default function Profile() {
  const { profile, church } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [posts, setPosts] = useState<UserPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);

  const { data: myGroupsData, isLoading: loadingGroups } = useMyGroups();
  const { data: friendCount = 0 } = useFriendCount();
  const groups = myGroupsData?.groups || [];

  // Fetch user's posts
  useEffect(() => {
    const fetchPosts = async () => {
      if (!church?.id || !profile?.id) return;
      setLoadingPosts(true);
      try {
        const result = await Parse.Cloud.run('getUserPosts', {
          churchId: church.id,
          profileId: profile.id,
          limit: 20
        });
        setPosts(result.posts || []);
      } catch (error) {
        console.error('Failed to fetch user posts:', error);
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchPosts();
  }, [church?.id, profile?.id]);

  const displayName = profile?.displayName ||
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() ||
    'Member';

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
        opacity={0.1}
        pointerEvents="none"
        filter="blur(40px)"
      />

      {/* Header */}
      <Box pt={14} px={4} pb={3}>
        <HStack justify="space-between" mb={4}>
          <Text fontSize="xl" fontWeight="700" color="#f5f0eb">
            Profile
          </Text>
          <HStack gap={1}>
            <PrayerButton />
            <Box
              as="button"
              p={2}
              color="rgba(255, 255, 255, 0.5)"
              onClick={() => navigate('/profile/settings')}
            >
              <Settings size={22} />
            </Box>
          </HStack>
        </HStack>

        {/* Profile Header */}
        <VStack gap={3} align="center" mb={5}>
          {/* Avatar */}
          <Box
            w="90px"
            h="90px"
            borderRadius="full"
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
            overflow="hidden"
          >
            {profile?.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={displayName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <User size={40} color="white" />
            )}
          </Box>

          {/* Name & Church */}
          <VStack gap={1}>
            <HStack gap={2}>
              <Text fontSize="xl" fontWeight="700" color="#f5f0eb">
                {displayName}
              </Text>
              {/* Role Badge */}
              {profile?.role === 'admin' && (
                <HStack
                  gap={1}
                  px={2}
                  py={0.5}
                  bg="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                  borderRadius="full"
                >
                  <Crown size={12} color="white" />
                  <Text fontSize="xs" fontWeight="600" color="white">
                    Admin
                  </Text>
                </HStack>
              )}
              {profile?.role === 'leader' && (
                <HStack
                  gap={1}
                  px={2}
                  py={0.5}
                  bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                  borderRadius="full"
                >
                  <ShieldIcon size={12} color="white" />
                  <Text fontSize="xs" fontWeight="600" color="white">
                    Leader
                  </Text>
                </HStack>
              )}
            </HStack>
            {profile?.bio && (
              <Text
                color="rgba(255, 255, 255, 0.6)"
                fontSize="sm"
                textAlign="center"
                maxW="280px"
                lineHeight="1.5"
              >
                {profile.bio}
              </Text>
            )}
            <Box
              mt={1}
              px={3}
              py={1}
              bg="rgba(255, 255, 255, 0.05)"
              borderRadius="full"
              border="1px solid rgba(255, 255, 255, 0.08)"
            >
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)">
                {church?.name}
              </Text>
            </Box>
          </VStack>

          {/* Edit Profile Button */}
          <Box
            as="button"
            mt={2}
            px={5}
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
            transition="all 0.2s"
            _hover={{ bg: 'rgba(255, 255, 255, 0.1)' }}
            onClick={() => navigate('/profile/edit')}
          >
            <Pencil size={16} />
            Edit Profile
          </Box>

          {/* Stats */}
          <HStack gap={6} mt={2}>
            <VStack gap={0}>
              <Text fontSize="lg" fontWeight="700" color="#f5f0eb">
                {posts.length}
              </Text>
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                Posts
              </Text>
            </VStack>
            <VStack gap={0}>
              <Text fontSize="lg" fontWeight="700" color="#f5f0eb">
                {groups.length}
              </Text>
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                Groups
              </Text>
            </VStack>
            <VStack gap={0}>
              <Text fontSize="lg" fontWeight="700" color="#f5f0eb">
                {friendCount}
              </Text>
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                Friends
              </Text>
            </VStack>
          </HStack>
        </VStack>

        {/* Tabs */}
        <HStack gap={0} bg="rgba(255, 255, 255, 0.03)" borderRadius="xl" p={1}>
          {([
            { key: 'posts', icon: User, label: 'Posts' },
            { key: 'groups', icon: Users, label: 'Groups' },
            { key: 'friends', icon: UsersRound, label: 'Friends' },
            { key: 'family', icon: Heart, label: 'Family' },
          ] as const).map((tab) => (
            <Box
              key={tab.key}
              as="button"
              flex={1}
              py={2}
              borderRadius="lg"
              bg={activeTab === tab.key ? 'var(--church-primary)' : 'transparent'}
              color={activeTab === tab.key ? 'white' : 'rgba(255, 255, 255, 0.5)'}
              fontSize="xs"
              fontWeight="500"
              transition="all 0.2s"
              display="flex"
              alignItems="center"
              justifyContent="center"
              gap={1.5}
              onClick={() => setActiveTab(tab.key)}
            >
              <tab.icon size={14} />
              {tab.label}
            </Box>
          ))}
        </HStack>
      </Box>

      {/* Content */}
      <Box px={4} py={4} pb={32}>
        {/* Posts Tab */}
        {activeTab === 'posts' && (
          <VStack gap={4} align="stretch">
            {loadingPosts ? (
              <VStack py={12}>
                <Spinner size="md" color="var(--church-primary)" />
              </VStack>
            ) : posts.length === 0 ? (
              <VStack py={12} gap={4}>
                <Box
                  p={4}
                  borderRadius="full"
                  bg="rgba(255, 255, 255, 0.03)"
                >
                  <User size={32} color="rgba(255, 255, 255, 0.3)" />
                </Box>
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center">
                  No posts yet
                </Text>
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
                    author: post.author,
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

        {/* Groups Tab */}
        {activeTab === 'groups' && (
          <VStack gap={3} align="stretch">
            {loadingGroups ? (
              <VStack py={12}>
                <Spinner size="md" color="var(--church-primary)" />
              </VStack>
            ) : groups.length === 0 ? (
              <VStack py={12} gap={4}>
                <Box
                  p={4}
                  borderRadius="full"
                  bg="rgba(255, 255, 255, 0.03)"
                >
                  <Users size={32} color="rgba(255, 255, 255, 0.3)" />
                </Box>
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center">
                  Not in any groups yet
                </Text>
                <Box
                  as="button"
                  px={5}
                  py={2.5}
                  bg="var(--church-primary)"
                  borderRadius="xl"
                  color="white"
                  fontSize="sm"
                  fontWeight="500"
                  onClick={() => navigate('/groups/discover')}
                >
                  Discover Groups
                </Box>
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
                  textAlign="left"
                  transition="all 0.2s"
                  _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
                  onClick={() => navigate(`/groups/${group.id}`)}
                >
                  <Box
                    w="48px"
                    h="48px"
                    borderRadius="xl"
                    bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                  >
                    <Text fontSize="lg" fontWeight="700" color="white">
                      {group.name.charAt(0)}
                    </Text>
                  </Box>
                  <VStack align="start" gap={0} flex={1}>
                    <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
                      {group.name}
                    </Text>
                    <HStack gap={2}>
                      <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                        {group.memberCount} members
                      </Text>
                      {group.role === 'leader' && (
                        <Text fontSize="xs" color="var(--church-primary)" fontWeight="500">
                          Leader
                        </Text>
                      )}
                    </HStack>
                  </VStack>
                </Box>
              ))
            )}
          </VStack>
        )}

        {/* Friends Tab */}
        {activeTab === 'friends' && <FriendsTab />}

        {/* Family Tab */}
        {activeTab === 'family' && <FamilyTab />}
      </Box>
    </Box>
  );
}

