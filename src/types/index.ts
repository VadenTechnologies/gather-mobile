/**
 * Core type definitions for Gather Church App
 */

export interface User {
  id: string;
  email: string;
  emailVerified: boolean;
}

export interface UserProfile {
  id: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  photoUrl?: string;
  role: 'member' | 'leader' | 'admin' | null;
  status: 'active' | 'pending' | 'suspended';
}

export interface Church {
  id: string;
  name: string;
  slug: string;
  description?: string;
  location?: string;
  timezone?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  websiteUrl?: string;
}

export interface ChurchBranding {
  id: string;
  primaryColor: string;
  primaryColorLight?: string;
  primaryColorDark?: string;
  accentColor?: string;
  logoUrl?: string;
  wordmarkUrl?: string;
  backgroundImageUrl?: string;
  fontFamily?: string;
  givingUrl?: string;
  // Planning Center signup URL for users not in PCO records
  pcoMemberSignupUrl?: string;
  // Whether PCO integration is enabled for this church
  pcoEnabled?: boolean;
}

// Auth flow types
export type AuthScreen =
  | 'welcome'
  | 'login'
  | 'signup'
  | 'forgot-password';

export interface ChurchSearchResult {
  id: string;
  name: string;
  slug: string;
  location?: string;
  logoUrl?: string;
  memberCount?: number;
}

// Feed types
export type PostType = 'text' | 'media' | 'link' | 'article';

export interface PostAuthor {
  id?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
}

export interface LinkedMedia {
  id: string;
  title: string;
  type: 'live' | 'vod' | 'aod';
  description?: string;
  artworkUrl?: string;
  durationSeconds?: number;
  seriesTitle?: string;
}

export interface FeedPost {
  id: string;
  postType: PostType;
  text?: string;
  title?: string;
  imageUrl?: string;
  mediaUrls?: string[];
  linkUrl?: string;
  linkMeta?: {
    title?: string;
    description?: string;
    imageUrl?: string;
  };
  status: 'draft' | 'published' | 'archived';
  visibility: 'public' | 'members';
  isPinned: boolean;
  publishedAt: string;
  createdAt: string;
  author: PostAuthor;
  linkedMedia?: LinkedMedia;
  // Future: reactions, comments count
  likeCount?: number;
  commentCount?: number;
  isLiked?: boolean;
}

// Comment types
export interface Comment {
  id: string;
  text: string;
  author: PostAuthor;
  createdAt: string | Date;
}

// Group types
export interface Group {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string | null;
  status: 'active' | 'archived';
  memberCount?: number;
  role?: 'leader' | 'member'; // User's role if they're a member
  joinedAt?: string;
  createdAt: string;
}

export interface GroupMembership {
  groupId: string;
  groupName: string;
  role: 'leader' | 'member';
}

// Post destination for composer
export type PostDestination =
  | { type: 'mainFeed' }
  | { type: 'group'; groupId: string; groupName: string };

// Group post types (simpler than church posts)
export type GroupPostType = 'text' | 'image' | 'update';

export interface GroupPost {
  id: string;
  type: GroupPostType;
  text?: string;
  imageUrl?: string;
  status: 'published' | 'removed';
  authorId?: string;
  authorFirstName: string;
  authorLastName: string;
  authorPhotoUrl?: string | null;
  groupId?: string;
  groupName?: string;
  createdAt: string;
}

// Group member info
export interface GroupMember {
  id: string;
  profileId: string;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
  role: 'leader' | 'member';
  joinedAt: string;
}

// Group event types
export type RSVPStatus = 'going' | 'maybe' | 'notGoing';

export interface GroupEvent {
  id: string;
  title: string;
  description?: string;
  posterUrl?: string | null;
  eventDate: string;
  location?: string;
  goingCount?: number;
  maybeCount?: number;
  userRsvpStatus?: RSVPStatus | null;
  group?: {
    id: string;
    name: string;
  };
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string | null;
  };
  createdAt: string;
}

export interface EventRSVP {
  id: string;
  status: RSVPStatus;
  profile: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string | null;
  };
  createdAt: string;
}

// Messaging types
export type ConversationType = 'direct' | 'group' | 'prayer';

export interface MessageSender {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
}

export interface Message {
  id: string;
  text: string;
  type: 'text' | 'prayer_request' | 'image';
  sender: MessageSender;
  isMe: boolean;
  createdAt: string;
}

export interface ConversationParticipant {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
  isMe?: boolean;
  isLeader?: boolean;
  role?: string;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name?: string | null;
  groupId?: string | null;
  groupName?: string | null;
  groupImageUrl?: string | null;
  otherParticipant?: ConversationParticipant | null;
  lastMessage?: {
    id: string;
    text: string;
    createdAt: string;
  } | null;
  unreadCount: number;
  updatedAt: string;
}

export interface ConversationDetails {
  id: string;
  type: ConversationType;
  name: string;
  imageUrl?: string | null;
  groupId?: string | null;
  participants: ConversationParticipant[];
  createdAt: string;
}

export interface MessageableUser {
  id: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  photoUrl?: string | null;
}

// Privacy Settings types
export type PrivacyVisibility = 'public' | 'friends' | 'family' | 'private';
export type PrivacyWhoCanAccess = 'everyone' | 'friends' | 'family' | 'none';

export interface PrivacySettings {
  id: string;
  profileVisibility: PrivacyVisibility;
  whoCanMessage: PrivacyWhoCanAccess;
  whoCanSeeGroups: PrivacyWhoCanAccess;
  whoCanSeePosts: PrivacyWhoCanAccess;
}

// Friendship types
export type FriendshipStatus = 'none' | 'friends' | 'request_sent' | 'request_received';

export interface Friend {
  friendshipId: string;
  id: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string | null;
  friendsSince: string;
}

export interface FriendRequest {
  id: string;
  requester: {
    id: string;
    displayName?: string;
    firstName?: string;
    lastName?: string;
    photoUrl?: string | null;
  };
  createdAt: string;
}

// Family types
export type FamilyRole = 'head' | 'spouse' | 'child' | 'other';
export type RelationshipType =
  | 'great-grandfather'
  | 'great-grandmother'
  | 'grandfather'
  | 'grandmother'
  | 'father'
  | 'mother'
  | 'father-in-law'
  | 'mother-in-law'
  | 'stepfather'
  | 'stepmother'
  | 'husband'
  | 'wife'
  | 'brother'
  | 'sister'
  | 'half-brother'
  | 'half-sister'
  | 'stepbrother'
  | 'stepsister'
  | 'brother-in-law'
  | 'sister-in-law'
  | 'son'
  | 'daughter'
  | 'stepson'
  | 'stepdaughter'
  | 'son-in-law'
  | 'daughter-in-law'
  | 'grandson'
  | 'granddaughter'
  | 'great-grandson'
  | 'great-granddaughter'
  | 'uncle'
  | 'aunt'
  | 'nephew'
  | 'niece'
  | 'cousin'
  | 'godfather'
  | 'godmother'
  | 'godson'
  | 'goddaughter'
  | 'other';

export interface FamilyMember {
  id: string;
  membershipId: string;
  profileId?: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string | null;
  familyRole: FamilyRole;
  relationshipType?: RelationshipType;
  joinedAt?: string;
}

export interface FamilyInvite {
  id: string;
  familyName: string;
  familyGroupId: string;
  invitedBy: {
    id: string;
    displayName?: string;
    firstName?: string;
    lastName?: string;
    photoUrl?: string | null;
  };
  createdAt: string;
}

export interface FamilyEmailInvite {
  id: string;
  email: string;
  createdAt: string;
}

export interface FamilyData {
  familyGroupId: string | null;
  familyName: string | null;
  isHead: boolean;
  members: FamilyMember[];
  pendingMembers: FamilyMember[];
  pendingInvites: FamilyEmailInvite[];
}

// Public Profile types
export interface PublicProfile {
  id: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string | null;
  bio?: string;
  role?: string;
  isOwnProfile: boolean;
  isFriend: boolean;
  isFamily: boolean;
  friendshipStatus: FriendshipStatus;
  canViewProfile: boolean;
  canViewGroups: boolean;
  canViewPosts: boolean;
  canMessage: boolean;
}

// Re-export stream integration types
export * from './stream';
