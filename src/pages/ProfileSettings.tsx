/**
 * Profile Settings Page
 * Notification preferences, privacy, help & support, sign out, change church, delete profile
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text } from '@chakra-ui/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Bell, 
  Shield, 
  HelpCircle, 
  LogOut, 
  Church, 
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export default function ProfileSettings() {
  const { church, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLogout = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await logout();
      navigate('/');
    }
  };

  const handleDeleteAccount = async () => {
    // TODO: Implement account deletion
    alert('Account deletion will be implemented. Please contact support for now.');
    setShowDeleteConfirm(false);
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
            Settings
          </Text>
          <Box w="40px" /> {/* Spacer for centering */}
        </HStack>
      </Box>

      {/* Content */}
      <VStack px={4} gap={6} align="stretch">
        {/* Account Section */}
        <VStack gap={2} align="stretch">
          <Text 
            fontSize="xs" 
            color="rgba(255, 255, 255, 0.4)" 
            fontWeight="600" 
            textTransform="uppercase" 
            px={1}
            mb={1}
          >
            Account
          </Text>
          
          <SettingsItem
            icon={Bell}
            label="Notifications"
            onClick={() => navigate('/profile/notifications')}
          />
          <SettingsItem
            icon={Shield}
            label="Privacy"
            onClick={() => navigate('/profile/privacy')}
          />
        </VStack>

        {/* Church Section */}
        <VStack gap={2} align="stretch">
          <Text
            fontSize="xs"
            color="rgba(255, 255, 255, 0.4)"
            fontWeight="600"
            textTransform="uppercase"
            px={1}
            mb={1}
          >
            Church
          </Text>

          <SettingsItem
            icon={Church}
            label="Change Church"
            subtitle={church?.name}
            onClick={() => navigate('/profile/change-church')}
          />
        </VStack>

        {/* Support Section */}
        <VStack gap={2} align="stretch">
          <Text 
            fontSize="xs" 
            color="rgba(255, 255, 255, 0.4)" 
            fontWeight="600" 
            textTransform="uppercase" 
            px={1}
            mb={1}
          >
            Support
          </Text>
          
          <SettingsItem
            icon={HelpCircle}
            label="Help & Support"
            onClick={() => navigate('/profile/settings/help')}
          />
        </VStack>

        {/* Danger Zone */}
        <VStack gap={2} align="stretch" mt={4}>
          {/* Sign Out */}
          <Box
            as="button"
            p={4}
            bg="rgba(255, 255, 255, 0.03)"
            borderRadius="xl"
            border="1px solid rgba(255, 255, 255, 0.06)"
            display="flex"
            alignItems="center"
            gap={3}
            transition="all 0.2s"
            _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
            onClick={handleLogout}
          >
            <Box
              p={2}
              borderRadius="lg"
              bg="rgba(239, 68, 68, 0.1)"
            >
              <LogOut size={20} color="#ef4444" />
            </Box>
            <Text fontSize="sm" fontWeight="500" color="#ef4444">
              Sign Out
            </Text>
          </Box>

          {/* Delete Account */}
          <Box
            as="button"
            p={4}
            bg="rgba(239, 68, 68, 0.05)"
            borderRadius="xl"
            border="1px solid rgba(239, 68, 68, 0.15)"
            display="flex"
            alignItems="center"
            gap={3}
            transition="all 0.2s"
            _hover={{ bg: 'rgba(239, 68, 68, 0.1)' }}
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Box
              p={2}
              borderRadius="lg"
              bg="rgba(239, 68, 68, 0.15)"
            >
              <Trash2 size={20} color="#ef4444" />
            </Box>
            <VStack align="start" gap={0}>
              <Text fontSize="sm" fontWeight="500" color="#ef4444">
                Delete Account
              </Text>
              <Text fontSize="xs" color="rgba(239, 68, 68, 0.6)">
                Permanently remove your profile
              </Text>
            </VStack>
          </Box>
        </VStack>
      </VStack>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <Box
          position="fixed"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="rgba(0, 0, 0, 0.8)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex={100}
          px={6}
          onClick={() => setShowDeleteConfirm(false)}
        >
          <Box
            bg="#1a1a1a"
            borderRadius="2xl"
            p={6}
            maxW="350px"
            w="100%"
            border="1px solid rgba(239, 68, 68, 0.2)"
            onClick={(e) => e.stopPropagation()}
          >
            <VStack gap={4} align="center">
              <Box
                p={3}
                borderRadius="full"
                bg="rgba(239, 68, 68, 0.1)"
              >
                <AlertTriangle size={32} color="#ef4444" />
              </Box>
              <VStack gap={2}>
                <Text fontSize="lg" fontWeight="700" color="#f5f0eb" textAlign="center">
                  Delete Account?
                </Text>
                <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)" textAlign="center" lineHeight="1.6">
                  This action cannot be undone. All your data, posts, and connections will be permanently removed.
                </Text>
              </VStack>
              <HStack gap={3} w="100%" mt={2}>
                <Box
                  as="button"
                  flex={1}
                  py={3}
                  bg="rgba(255, 255, 255, 0.06)"
                  borderRadius="xl"
                  color="#f5f0eb"
                  fontSize="sm"
                  fontWeight="500"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Box>
                <Box
                  as="button"
                  flex={1}
                  py={3}
                  bg="#ef4444"
                  borderRadius="xl"
                  color="white"
                  fontSize="sm"
                  fontWeight="600"
                  onClick={handleDeleteAccount}
                >
                  Delete
                </Box>
              </HStack>
            </VStack>
          </Box>
        </Box>
      )}
    </Box>
  );
}

interface SettingsItemProps {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  label: string;
  subtitle?: string;
  onClick: () => void;
}

function SettingsItem({ icon: Icon, label, subtitle, onClick }: SettingsItemProps) {
  return (
    <Box
      as="button"
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      display="flex"
      alignItems="center"
      gap={3}
      transition="all 0.2s"
      _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
      onClick={onClick}
    >
      <Box
        p={2}
        borderRadius="lg"
        bg="rgba(255, 255, 255, 0.05)"
      >
        <Icon size={20} color="rgba(255, 255, 255, 0.6)" />
      </Box>
      <VStack align="start" gap={0} flex={1}>
        <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
          {label}
        </Text>
        {subtitle && (
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
            {subtitle}
          </Text>
        )}
      </VStack>
      <ChevronRight size={18} color="rgba(255, 255, 255, 0.3)" />
    </Box>
  );
}

