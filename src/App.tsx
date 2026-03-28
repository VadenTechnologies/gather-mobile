/**
 * Main App Component - Gather Church App (White-Label)
 *
 * White-label model: Each church gets their own app build.
 * The VITE_CHURCH_ID is configured at build time.
 *
 * Auth Flow:
 * - App launch → Load church branding → Welcome screen (branded)
 * - Signup/Login → Join/access THIS church
 * - Authenticated → Virtual Campus (Home)
 */

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Box, Spinner, Center, VStack, Text } from '@chakra-ui/react';
import { useAuthStore } from '@/store/authStore';
import { useCometChatInit } from '@/hooks/useMessages';

// Layout
import AppLayout from '@/components/AppLayout';

// Pages
import Welcome from '@/pages/Welcome';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Feed from '@/pages/Feed';
import PostDetail from '@/pages/PostDetail';
import Groups from '@/pages/Groups';
import GroupDiscover from '@/pages/GroupDiscover';
import GroupDetail from '@/pages/GroupDetail';
import GroupSettings from '@/pages/GroupSettings';
import EventDetail from '@/pages/EventDetail';
import Messages from '@/pages/Messages';
import ConversationDetail from '@/pages/ConversationDetail';
import NewConversation from '@/pages/NewConversation';
import Giving from '@/pages/Giving';
import Profile from '@/pages/Profile';
import ProfileSettings from '@/pages/ProfileSettings';
import PrivacySettings from '@/pages/PrivacySettings';
import EditProfile from '@/pages/EditProfile';
import NotificationSettings from '@/pages/NotificationSettings';
import ChangeChurch from '@/pages/ChangeChurch';
import PublicProfile from '@/pages/PublicProfile';
import LiveHQ from '@/pages/LiveHQ';
import StreamInstallGate from '@/components/stream/StreamInstallGate';
import { useStreamGate } from '@/hooks/useStreamGate';

// Create a React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000,
    },
  },
});

// Loading component
const LoadingScreen = () => (
  <Center minH="100vh" bg="bg.canvas">
    <Box
      w="60px"
      h="60px"
      borderRadius="xl"
      bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
      display="flex"
      alignItems="center"
      justifyContent="center"
      animation="pulse 2s ease-in-out infinite"
    >
      <Spinner size="lg" color="white" />
    </Box>
  </Center>
);

// Helper to convert hex to rgba
const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Apply church branding from auth store
const BrandingProvider = ({ children }: { children: React.ReactNode }) => {
  const { branding } = useAuthStore();

  useEffect(() => {
    if (branding?.primaryColor) {
      document.documentElement.style.setProperty('--church-primary', branding.primaryColor);
      // Also set the glow shadow based on primary color
      document.documentElement.style.setProperty('--shadow-glow-primary', hexToRgba(branding.primaryColor, 0.3));
    }
    if (branding?.primaryColorLight) {
      document.documentElement.style.setProperty('--church-primary-light', branding.primaryColorLight);
    }
    if (branding?.primaryColorDark) {
      document.documentElement.style.setProperty('--church-primary-dark', branding.primaryColorDark);
    }
    if (branding?.accentColor) {
      document.documentElement.style.setProperty('--church-accent', branding.accentColor);
      // Set accent-based glass effects for stained glass panels
      document.documentElement.style.setProperty('--shadow-glow-accent', hexToRgba(branding.accentColor, 0.25));
      document.documentElement.style.setProperty('--glass-accent-bg', hexToRgba(branding.accentColor, 0.03));
      document.documentElement.style.setProperty('--glass-accent-subtle', hexToRgba(branding.accentColor, 0.06));
      document.documentElement.style.setProperty('--glass-accent-border', hexToRgba(branding.accentColor, 0.12));
      document.documentElement.style.setProperty('--glass-accent-strong', hexToRgba(branding.accentColor, 0.18));
      document.documentElement.style.setProperty('--glass-accent-glow', hexToRgba(branding.accentColor, 0.08));
    }
  }, [branding]);

  return <>{children}</>;
};

// Error screen for initialization failures
const ErrorScreen = ({ message }: { message: string }) => (
  <Center minH="100vh" bg="bg.canvas">
    <VStack gap={4} textAlign="center" px={8}>
      <Text fontSize="xl" fontWeight="600" color="text.primary">
        Unable to Load
      </Text>
      <Text color="text.secondary">
        {message}
      </Text>
    </VStack>
  </Center>
);

// CometChat initializer - runs when user is authenticated
const CometChatInitializer = ({ children }: { children: React.ReactNode }) => {
  const { isInitialized, isInitializing, initError } = useCometChatInit();

  // Log CometChat status (non-blocking)
  useEffect(() => {
    if (initError) {
      console.warn('[CometChat] Init error (non-blocking):', initError);
    }
    if (isInitialized) {
      console.log('[CometChat] Ready for real-time messaging');
    }
  }, [isInitialized, isInitializing, initError]);

  return <>{children}</>;
};

// Protected Route - requires authentication
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading, isInitialized } = useAuthStore();

  if (!isInitialized || isLoading) {
    return <LoadingScreen />;
  }

  // Not logged in → go to welcome
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Wrap with CometChat initializer for real-time messaging
  return <CometChatInitializer>{children}</CometChatInitializer>;
};

// Root redirect logic
const RootRedirect = () => {
  const { user, isInitialized, isLoading } = useAuthStore();

  if (!isInitialized || isLoading) {
    return <LoadingScreen />;
  }

  // Logged in → feed (default tab)
  if (user) {
    return <Navigate to="/feed" replace />;
  }

  // Otherwise show welcome (church is always loaded for white-label)
  return <Welcome />;
};

function AppContent() {
  const { initialize, isInitialized, initError } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  // Show error if church failed to load
  if (initError) {
    return <ErrorScreen message={initError} />;
  }

  return (
    <BrowserRouter>
      <BrandingProvider>
        <Routes>
          {/* Root - Welcome or redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Auth flow */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes with bottom nav */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/feed" element={<Feed />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/giving" element={<Giving />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Full-screen protected routes (no bottom nav) */}
          <Route path="/feed/:postId" element={<ProtectedRoute><PostDetail /></ProtectedRoute>} />
          <Route path="/live" element={<ProtectedRoute><LiveHQ /></ProtectedRoute>} />
          <Route path="/groups/discover" element={<ProtectedRoute><GroupDiscover /></ProtectedRoute>} />
          <Route path="/groups/:groupId" element={<ProtectedRoute><GroupDetail /></ProtectedRoute>} />
          <Route path="/groups/:groupId/settings" element={<ProtectedRoute><GroupSettings /></ProtectedRoute>} />
          <Route path="/groups/:groupId/events/:eventId" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
          <Route path="/groups/:groupId/posts/:postId" element={<ProtectedRoute><PostDetail /></ProtectedRoute>} />
          <Route path="/messages/new" element={<ProtectedRoute><NewConversation /></ProtectedRoute>} />
          <Route path="/messages/:conversationId" element={<ProtectedRoute><ConversationDetail /></ProtectedRoute>} />
          <Route path="/profile/settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
          <Route path="/profile/privacy" element={<ProtectedRoute><PrivacySettings /></ProtectedRoute>} />
          <Route path="/profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/profile/notifications" element={<ProtectedRoute><NotificationSettings /></ProtectedRoute>} />
          <Route path="/profile/change-church" element={<ProtectedRoute><ChangeChurch /></ProtectedRoute>} />
          <Route path="/profile/:profileId" element={<ProtectedRoute><PublicProfile /></ProtectedRoute>} />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrandingProvider>
    </BrowserRouter>
  );
}

// Stream Install Gate wrapper
function StreamGateWrapper() {
  const { isOpen, payload, mediaTitle, mediaType, hideGate } = useStreamGate();

  if (!isOpen || !payload) return null;

  return (
    <StreamInstallGate
      isOpen={isOpen}
      onClose={hideGate}
      payload={payload}
      mediaTitle={mediaTitle}
      mediaType={mediaType === 'live' || mediaType === 'vod' || mediaType === 'aod' ? mediaType : undefined}
    />
  );
}

// Main App wraps with QueryClientProvider
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <StreamGateWrapper />
    </QueryClientProvider>
  );
}

export default App;

