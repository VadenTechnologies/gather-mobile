/**
 * Family Tab Component
 * Shows family members and pending invites
 */

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Box, VStack, HStack, Text, Spinner, Input } from '@chakra-ui/react';
import { Heart, UserPlus, User, Check, X, Mail, Crown, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  useFamilyMembers,
  usePendingFamilyInvites,
  useInviteFamilyMember,
  useAcceptFamilyInvite,
  useDeclineFamilyInvite,
  useRemoveFamilyMember,
  useCancelFamilyEmailInvite,
  useUpdateFamilyMemberRelationship,
} from '@/hooks/useSocial';
import { useAuthStore } from '@/store/authStore';
import type { FamilyMember, FamilyInvite, FamilyEmailInvite, RelationshipType } from '@/types';

interface RelationshipCategory {
  title: string;
  options: { value: RelationshipType; label: string; emoji: string }[];
}

const RELATIONSHIP_CATEGORIES: RelationshipCategory[] = [
  {
    title: 'Grandparents & Great-Grandparents',
    options: [
      { value: 'great-grandfather', label: 'Great-Grandfather', emoji: '👴' },
      { value: 'great-grandmother', label: 'Great-Grandmother', emoji: '👵' },
      { value: 'grandfather', label: 'Grandfather', emoji: '👴' },
      { value: 'grandmother', label: 'Grandmother', emoji: '👵' },
    ],
  },
  {
    title: 'Parents',
    options: [
      { value: 'father', label: 'Father', emoji: '👨' },
      { value: 'mother', label: 'Mother', emoji: '👩' },
      { value: 'stepfather', label: 'Stepfather', emoji: '👨' },
      { value: 'stepmother', label: 'Stepmother', emoji: '👩' },
      { value: 'father-in-law', label: 'Father-in-Law', emoji: '👨' },
      { value: 'mother-in-law', label: 'Mother-in-Law', emoji: '👩' },
    ],
  },
  {
    title: 'Spouse',
    options: [
      { value: 'husband', label: 'Husband', emoji: '💑' },
      { value: 'wife', label: 'Wife', emoji: '💑' },
    ],
  },
  {
    title: 'Siblings',
    options: [
      { value: 'brother', label: 'Brother', emoji: '👦' },
      { value: 'sister', label: 'Sister', emoji: '👧' },
      { value: 'half-brother', label: 'Half-Brother', emoji: '👦' },
      { value: 'half-sister', label: 'Half-Sister', emoji: '👧' },
      { value: 'stepbrother', label: 'Stepbrother', emoji: '👦' },
      { value: 'stepsister', label: 'Stepsister', emoji: '👧' },
      { value: 'brother-in-law', label: 'Brother-in-Law', emoji: '👨' },
      { value: 'sister-in-law', label: 'Sister-in-Law', emoji: '👩' },
    ],
  },
  {
    title: 'Children',
    options: [
      { value: 'son', label: 'Son', emoji: '👦' },
      { value: 'daughter', label: 'Daughter', emoji: '👧' },
      { value: 'stepson', label: 'Stepson', emoji: '👦' },
      { value: 'stepdaughter', label: 'Stepdaughter', emoji: '👧' },
      { value: 'son-in-law', label: 'Son-in-Law', emoji: '👨' },
      { value: 'daughter-in-law', label: 'Daughter-in-Law', emoji: '👩' },
    ],
  },
  {
    title: 'Grandchildren & Great-Grandchildren',
    options: [
      { value: 'grandson', label: 'Grandson', emoji: '👦' },
      { value: 'granddaughter', label: 'Granddaughter', emoji: '👧' },
      { value: 'great-grandson', label: 'Great-Grandson', emoji: '👦' },
      { value: 'great-granddaughter', label: 'Great-Granddaughter', emoji: '👧' },
    ],
  },
  {
    title: 'Extended Family',
    options: [
      { value: 'uncle', label: 'Uncle', emoji: '👨' },
      { value: 'aunt', label: 'Aunt', emoji: '👩' },
      { value: 'nephew', label: 'Nephew', emoji: '👦' },
      { value: 'niece', label: 'Niece', emoji: '👧' },
      { value: 'cousin', label: 'Cousin', emoji: '🧑' },
    ],
  },
  {
    title: 'Godparents & Godchildren',
    options: [
      { value: 'godfather', label: 'Godfather', emoji: '✝️' },
      { value: 'godmother', label: 'Godmother', emoji: '✝️' },
      { value: 'godson', label: 'Godson', emoji: '✝️' },
      { value: 'goddaughter', label: 'Goddaughter', emoji: '✝️' },
    ],
  },
  {
    title: 'Other',
    options: [
      { value: 'other', label: 'Other Family Member', emoji: '👤' },
    ],
  },
];

// Flatten for quick lookup
const ALL_RELATIONSHIPS = RELATIONSHIP_CATEGORIES.flatMap(c => c.options);

export default function FamilyTab() {
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  
  const { data: familyData, isLoading: loadingFamily } = useFamilyMembers();
  const { data: invitesData, isLoading: loadingInvites } = usePendingFamilyInvites();
  
  const inviteMember = useInviteFamilyMember();
  const acceptInvite = useAcceptFamilyInvite();
  const declineInvite = useDeclineFamilyInvite();
  const removeMember = useRemoveFamilyMember();
  const cancelEmailInvite = useCancelFamilyEmailInvite();
  const updateRelationship = useUpdateFamilyMemberRelationship();

  const members = familyData?.members || [];
  const pendingMembers = familyData?.pendingMembers || [];
  const emailInvites = familyData?.pendingInvites || [];
  const familyName = familyData?.familyName;
  const myInvites = invitesData?.invites || [];

  // Check if current user is family head (use isHead from backend if available)
  const isHead = familyData?.isHead ?? members.some(m => m.id === profile?.id && m.familyRole === 'head');

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    try {
      await inviteMember.mutateAsync({ email: inviteEmail.trim() });
      setInviteEmail('');
      setShowInviteForm(false);
    } catch (error) {
      console.error('Failed to invite:', error);
    }
  };

  if (loadingFamily || loadingInvites) {
    return (
      <VStack py={12}>
        <Spinner size="md" color="var(--church-primary)" />
      </VStack>
    );
  }

  return (
    <VStack gap={4} align="stretch">
      {/* Pending Invites for Current User */}
      {myInvites.length > 0 && (
        <VStack gap={2} align="stretch">
          <Text fontSize="xs" color="rgba(255,255,255,0.4)" fontWeight="600" textTransform="uppercase">
            Family Invitations
          </Text>
          {myInvites.map((invite) => (
            <FamilyInviteCard
              key={invite.id}
              invite={invite}
              onAccept={() => acceptInvite.mutateAsync(invite.id)}
              onDecline={() => declineInvite.mutateAsync(invite.id)}
              isLoading={acceptInvite.isPending || declineInvite.isPending}
            />
          ))}
        </VStack>
      )}

      {/* Family Name Header */}
      {familyName && (
        <Box
          p={4}
          bg="rgba(255, 255, 255, 0.03)"
          borderRadius="xl"
          border="1px solid rgba(255, 255, 255, 0.06)"
        >
          <HStack gap={3}>
            <Box
              p={2}
              borderRadius="full"
              bg="linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)"
            >
              <Heart size={18} color="white" />
            </Box>
            <Text fontSize="md" fontWeight="600" color="#f5f0eb">
              The {familyName} Family
            </Text>
          </HStack>
        </Box>
      )}

      {/* Add Family Member Button */}
      {showInviteForm ? (
        <Box
          p={4}
          bg="rgba(255, 255, 255, 0.03)"
          borderRadius="xl"
          border="1px solid rgba(255, 255, 255, 0.1)"
        >
          <VStack gap={3} align="stretch">
            <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
              Invite Family Member
            </Text>
            <Input
              placeholder="Enter email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              bg="rgba(255, 255, 255, 0.05)"
              border="1px solid rgba(255, 255, 255, 0.1)"
              borderRadius="lg"
              color="#f5f0eb"
              px={4}
              py={3}
              _placeholder={{ color: 'rgba(255, 255, 255, 0.3)' }}
              _focus={{ borderColor: 'var(--church-primary)' }}
            />
            <HStack gap={2}>
              <Box
                as="button"
                flex={1}
                py={2}
                bg="var(--church-primary)"
                borderRadius="lg"
                color="white"
                fontSize="sm"
                fontWeight="500"
                onClick={handleInvite}
                _disabled={{ opacity: 0.5, cursor: 'not-allowed' }}
                aria-disabled={inviteMember.isPending}
                opacity={inviteMember.isPending ? 0.5 : 1}
                pointerEvents={inviteMember.isPending ? 'none' : 'auto'}
              >
                {inviteMember.isPending ? 'Sending...' : 'Send Invite'}
              </Box>
              <Box
                as="button"
                px={4}
                py={2}
                bg="rgba(255, 255, 255, 0.1)"
                borderRadius="lg"
                color="rgba(255, 255, 255, 0.6)"
                fontSize="sm"
                onClick={() => setShowInviteForm(false)}
              >
                Cancel
              </Box>
            </HStack>
          </VStack>
        </Box>
      ) : (
        <Box
          as="button"
          p={4}
          bg="rgba(255, 255, 255, 0.03)"
          borderRadius="xl"
          border="1px dashed rgba(255, 255, 255, 0.15)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          gap={2}
          color="var(--church-primary)"
          fontSize="sm"
          fontWeight="500"
          onClick={() => setShowInviteForm(true)}
        >
          <UserPlus size={18} />
          Add Family Member
        </Box>
      )}

      {/* Family Members */}
      {members.length === 0 && emailInvites.length === 0 ? (
        <VStack py={8} gap={4}>
          <Box p={4} borderRadius="full" bg="rgba(255, 255, 255, 0.03)">
            <Heart size={32} color="rgba(255, 255, 255, 0.3)" />
          </Box>
          <VStack gap={1}>
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" textAlign="center">
              No family members yet
            </Text>
            <Text color="rgba(255, 255, 255, 0.3)" fontSize="xs" textAlign="center" maxW="250px">
              Add your family members by email
            </Text>
          </VStack>
        </VStack>
      ) : (
        <>
          {/* Current Members */}
          {members.map((member) => (
            <FamilyMemberCard
              key={member.membershipId || member.id}
              member={member}
              isHead={isHead}
              isCurrentUser={member.id === profile?.id}
              onRemove={() => removeMember.mutateAsync(member.membershipId)}
              onViewProfile={() => member.id !== profile?.id && navigate(`/profile/${member.id}`)}
              onUpdateRelationship={async (relationshipType) => {
                if (!member.membershipId) {
                  console.error('No membershipId for member:', member);
                  return;
                }
                try {
                  await updateRelationship.mutateAsync({
                    membershipId: member.membershipId,
                    relationshipType
                  });
                } catch (error) {
                  console.error('Failed to update relationship:', error);
                }
              }}
              isUpdating={updateRelationship.isPending}
            />
          ))}

          {/* Pending Members */}
          {pendingMembers.length > 0 && (
            <>
              <Text fontSize="xs" color="rgba(255,255,255,0.4)" fontWeight="600" textTransform="uppercase" mt={2}>
                Pending Approval
              </Text>
              {pendingMembers.map((member) => (
                <FamilyMemberCard
                  key={member.membershipId || member.id}
                  member={member}
                  isPending
                  isHead={isHead}
                  onRemove={() => removeMember.mutateAsync(member.membershipId)}
                />
              ))}
            </>
          )}

          {/* Email Invites */}
          {emailInvites.length > 0 && isHead && (
            <>
              <Text fontSize="xs" color="rgba(255,255,255,0.4)" fontWeight="600" textTransform="uppercase" mt={2}>
                Email Invitations
              </Text>
              {emailInvites.map((invite) => (
                <EmailInviteCard
                  key={invite.id}
                  invite={invite}
                  onCancel={() => cancelEmailInvite.mutateAsync(invite.id)}
                />
              ))}
            </>
          )}
        </>
      )}
    </VStack>
  );
}

// Family Member Card
function FamilyMemberCard({
  member,
  isHead,
  isCurrentUser,
  isPending,
  onRemove,
  onViewProfile,
  onUpdateRelationship,
  isUpdating,
}: {
  member: FamilyMember;
  isHead?: boolean;
  isCurrentUser?: boolean;
  isPending?: boolean;
  onRemove?: () => void;
  onViewProfile?: () => void;
  onUpdateRelationship?: (relationshipType: string) => void;
  isUpdating?: boolean;
}) {
  const [showRelationshipPicker, setShowRelationshipPicker] = useState(false);
  const displayName = member.displayName ||
    `${member.firstName || ''} ${member.lastName || ''}`.trim() ||
    'Member';

  const relationshipOption = member.relationshipType
    ? ALL_RELATIONSHIPS.find(o => o.value === member.relationshipType)
    : null;

  return (
    <>
      <Box
        as={onViewProfile ? 'button' : 'div'}
        w="100%"
        p={4}
        bg="rgba(255, 255, 255, 0.03)"
        borderRadius="xl"
        border="1px solid rgba(255, 255, 255, 0.06)"
        display="flex"
        alignItems="center"
        gap={3}
        textAlign="left"
        opacity={isPending ? 0.6 : 1}
        onClick={onViewProfile}
      >
        <Box
          w="48px"
          h="48px"
          borderRadius="full"
          bg="linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          overflow="hidden"
        >
          {member.photoUrl ? (
            <img src={member.photoUrl} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <User size={24} color="white" />
          )}
        </Box>
        <VStack align="start" gap={0} flex={1}>
          <HStack gap={2}>
            <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
              {displayName}
            </Text>
            {member.familyRole === 'head' && <Crown size={14} color="#f59e0b" />}
            {isPending && (
              <Text fontSize="xs" color="var(--church-primary)">Pending</Text>
            )}
          </HStack>
          {/* Show relationship type or editable button for head */}
          {isHead && !isCurrentUser && onUpdateRelationship ? (
            <Box
              as="button"
              fontSize="xs"
              color={relationshipOption ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.4)'}
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                setShowRelationshipPicker(true);
              }}
              opacity={isUpdating ? 0.5 : 1}
              pointerEvents={isUpdating ? 'none' : 'auto'}
              _hover={{ textDecoration: 'underline' }}
              display="flex"
              alignItems="center"
              gap={1}
            >
              {relationshipOption ? (
                <>
                  <Text as="span">{relationshipOption.emoji}</Text>
                  <Text as="span">{relationshipOption.label}</Text>
                </>
              ) : (
                'Set relationship →'
              )}
            </Box>
          ) : (
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" display="flex" alignItems="center" gap={1}>
              {relationshipOption ? (
                <>
                  <Text as="span">{relationshipOption.emoji}</Text>
                  <Text as="span">{relationshipOption.label}</Text>
                </>
              ) : (
                member.familyRole
              )}
            </Text>
          )}
        </VStack>
        {isHead && !isCurrentUser && onRemove && (
          <Box
            as="button"
            p={2}
            borderRadius="full"
            color="rgba(255, 255, 255, 0.3)"
            _hover={{ color: '#ef4444' }}
            onClick={(e: React.MouseEvent) => { e.stopPropagation(); onRemove(); }}
          >
            <Trash2 size={16} />
          </Box>
        )}
      </Box>

      {/* Relationship Picker Modal */}
      {showRelationshipPicker && onUpdateRelationship && (
        <RelationshipPickerModal
          memberName={displayName}
          currentValue={member.relationshipType}
          onSelect={(value) => {
            onUpdateRelationship(value);
            setShowRelationshipPicker(false);
          }}
          onClose={() => setShowRelationshipPicker(false)}
        />
      )}
    </>
  );
}

// Beautiful Relationship Picker Modal
function RelationshipPickerModal({
  memberName,
  currentValue,
  onSelect,
  onClose,
}: {
  memberName: string;
  currentValue?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  const handleSelect = (value: string) => {
    onSelect(value);
  };

  const modalContent = (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0, 0, 0, 0.85)"
      zIndex={1000}
      display="flex"
      alignItems="flex-end"
      justifyContent="center"
      onClick={onClose}
    >
      <Box
        w="100%"
        maxW="500px"
        maxH="85vh"
        bg="linear-gradient(180deg, #1a1a1a 0%, #0c0a0f 100%)"
        borderTopRadius="3xl"
        overflow="hidden"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        {/* Header */}
        <Box
          p={5}
          borderBottom="1px solid rgba(255, 255, 255, 0.08)"
          position="sticky"
          top={0}
          bg="linear-gradient(180deg, #1a1a1a 0%, #1a1a1a 100%)"
          zIndex={1}
        >
          {/* Drag indicator */}
          <Box
            w="40px"
            h="4px"
            bg="rgba(255, 255, 255, 0.2)"
            borderRadius="full"
            mx="auto"
            mb={4}
          />
          <VStack gap={1}>
            <Text fontSize="lg" fontWeight="700" color="#f5f0eb" textAlign="center">
              Select Relationship
            </Text>
            <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)" textAlign="center">
              How is {memberName} related to you?
            </Text>
          </VStack>
        </Box>

        {/* Scrollable Content */}
        <Box
          overflowY="auto"
          maxH="calc(85vh - 120px)"
          pb={8}
          css={{
            '&::-webkit-scrollbar': { width: '4px' },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.1)', borderRadius: '2px' },
          }}
        >
          {RELATIONSHIP_CATEGORIES.map((category, categoryIndex) => (
            <Box key={category.title}>
              {/* Category Header */}
              <Box
                px={5}
                py={3}
                bg="rgba(255, 255, 255, 0.02)"
                position="sticky"
                top={0}
              >
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(255, 255, 255, 0.4)"
                  textTransform="uppercase"
                  letterSpacing="0.05em"
                >
                  {category.title}
                </Text>
              </Box>

              {/* Category Options */}
              <VStack gap={0} align="stretch">
                {category.options.map((option) => {
                  const isSelected = option.value === currentValue;
                  return (
                    <Box
                      key={option.value}
                      as="button"
                      w="100%"
                      px={5}
                      py={3.5}
                      display="flex"
                      alignItems="center"
                      gap={4}
                      bg={isSelected ? 'rgba(236, 72, 153, 0.1)' : 'transparent'}
                      borderLeft={isSelected ? '3px solid' : '3px solid transparent'}
                      borderColor={isSelected ? 'var(--church-primary)' : 'transparent'}
                      _hover={{ bg: 'rgba(255, 255, 255, 0.03)' }}
                      transition="all 0.15s ease"
                      onClick={(e: React.MouseEvent) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSelect(option.value);
                      }}
                    >
                      {/* Emoji */}
                      <Box
                        w="40px"
                        h="40px"
                        borderRadius="xl"
                        bg={isSelected ? 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)' : 'rgba(255, 255, 255, 0.05)'}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="lg"
                        flexShrink={0}
                      >
                        {option.emoji}
                      </Box>

                      {/* Label */}
                      <Text
                        fontSize="md"
                        fontWeight={isSelected ? '600' : '500'}
                        color={isSelected ? '#f5f0eb' : 'rgba(255, 255, 255, 0.8)'}
                        flex={1}
                        textAlign="left"
                      >
                        {option.label}
                      </Text>

                      {/* Selected indicator */}
                      {isSelected && (
                        <Box
                          w="20px"
                          h="20px"
                          borderRadius="full"
                          bg="var(--church-primary)"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Check size={12} color="white" />
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </VStack>

              {/* Divider between categories */}
              {categoryIndex < RELATIONSHIP_CATEGORIES.length - 1 && (
                <Box h="1px" bg="rgba(255, 255, 255, 0.05)" mx={5} my={2} />
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );

  return createPortal(modalContent, document.body);
}

// Family Invite Card (for invites received)
function FamilyInviteCard({
  invite,
  onAccept,
  onDecline,
  isLoading,
}: {
  invite: FamilyInvite;
  onAccept: () => void;
  onDecline: () => void;
  isLoading: boolean;
}) {
  return (
    <Box
      p={4}
      bg="linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(244, 63, 94, 0.1) 100%)"
      borderRadius="xl"
      border="1px solid rgba(236, 72, 153, 0.2)"
    >
      <HStack gap={3}>
        <Box
          p={2}
          borderRadius="full"
          bg="linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)"
        >
          <Heart size={18} color="white" />
        </Box>
        <VStack align="start" gap={0} flex={1}>
          <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
            Join {invite.familyName} Family
          </Text>
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
            Invited by {invite.invitedBy.displayName || invite.invitedBy.firstName}
          </Text>
        </VStack>
        <HStack gap={2}>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg="#ec4899"
            color="white"
            opacity={isLoading ? 0.5 : 1}
            pointerEvents={isLoading ? 'none' : 'auto'}
            onClick={onAccept}
          >
            <Check size={18} />
          </Box>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg="rgba(255, 255, 255, 0.1)"
            color="rgba(255, 255, 255, 0.6)"
            opacity={isLoading ? 0.5 : 1}
            pointerEvents={isLoading ? 'none' : 'auto'}
            onClick={onDecline}
          >
            <X size={18} />
          </Box>
        </HStack>
      </HStack>
    </Box>
  );
}

// Email Invite Card (for pending email invites)
function EmailInviteCard({
  invite,
  onCancel,
}: {
  invite: FamilyEmailInvite;
  onCancel: () => void;
}) {
  return (
    <Box
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      display="flex"
      alignItems="center"
      gap={3}
    >
      <Box
        w="48px"
        h="48px"
        borderRadius="full"
        bg="rgba(255, 255, 255, 0.05)"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Mail size={20} color="rgba(255, 255, 255, 0.4)" />
      </Box>
      <VStack align="start" gap={0} flex={1}>
        <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
          {invite.email}
        </Text>
        <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
          Invited {new Date(invite.createdAt).toLocaleDateString()}
        </Text>
      </VStack>
      <Box
        as="button"
        p={2}
        borderRadius="full"
        color="rgba(255, 255, 255, 0.3)"
        _hover={{ color: '#ef4444' }}
        onClick={onCancel}
      >
        <X size={16} />
      </Box>
    </Box>
  );
}

