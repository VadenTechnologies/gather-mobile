/**
 * Prayer Request Panel
 * Full-screen slide-in panel from the right for submitting prayer requests
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { ArrowLeft, Heart, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import Parse from 'parse';

interface PrayerRequestPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrayerRequestPanel({ isOpen, onClose }: PrayerRequestPanelProps) {
  const { church } = useAuthStore();
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!church?.id || !text.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      await Parse.Cloud.run('submitPrayerRequest', {
        churchId: church.id,
        text: text.trim(),
      });

      setIsSubmitted(true);
      setText('');

      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
        // Reset state after panel closes
        setTimeout(() => {
          setIsSubmitted(false);
        }, 300);
      }, 2000);
    } catch (err) {
      console.error('Failed to submit prayer request:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    onClose();
    // Reset state after panel closes
    setTimeout(() => {
      setText('');
      setError('');
      setIsSubmitted(false);
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <Box
        position="fixed"
        inset={0}
        bg="blackAlpha.600"
        zIndex={2000}
        onClick={handleClose}
        opacity={isOpen ? 1 : 0}
        transition="opacity 0.3s ease"
      />

      {/* Panel */}
      <Box
        position="fixed"
        top={0}
        right={0}
        bottom={0}
        w="100%"
        maxW="420px"
        bg="#0c0a0f"
        zIndex={2001}
        transform={isOpen ? 'translateX(0)' : 'translateX(100%)'}
        transition="transform 0.3s ease"
        display="flex"
        flexDirection="column"
      >
        {/* Ambient glow */}
        <Box
          position="absolute"
          top="5%"
          right="-10%"
          width="60%"
          height="30%"
          background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
          opacity={0.12}
          pointerEvents="none"
          filter="blur(40px)"
        />

        {/* Header */}
        <Box pt={14} px={4} pb={3}>
          <HStack justify="space-between">
            <Box
              as="button"
              p={2}
              ml={-2}
              color="rgba(255, 255, 255, 0.6)"
              onClick={handleClose}
              _hover={{ color: 'white' }}
            >
              <ArrowLeft size={24} />
            </Box>
            <Text fontSize="lg" fontWeight="600" color="#f5f0eb">
              Prayer Request
            </Text>
            <Box w="40px" /> {/* Spacer for centering */}
          </HStack>
        </Box>

        {/* Content */}
        {isSubmitted ? (
          <SuccessState />
        ) : (
          <FormState
            text={text}
            setText={setText}
            error={error}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
          />
        )}
      </Box>
    </>
  );
}

function SuccessState() {
  return (
    <VStack flex={1} justify="center" px={6} gap={6}>
      <Box
        p={5}
        borderRadius="full"
        bg="linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(16, 185, 129, 0.2) 100%)"
        border="1px solid rgba(34, 197, 94, 0.3)"
      >
        <Check size={40} color="#22c55e" />
      </Box>
      <VStack gap={2} textAlign="center">
        <Text fontSize="xl" fontWeight="700" color="#f5f0eb">
          Thank you for sharing
        </Text>
        <Text color="rgba(255, 255, 255, 0.6)" fontSize="sm" lineHeight="1.6">
          Our team will be praying for you
        </Text>
      </VStack>
    </VStack>
  );
}

interface FormStateProps {
  text: string;
  setText: (text: string) => void;
  error: string;
  isSubmitting: boolean;
  onSubmit: () => void;
}

function FormState({ text, setText, error, isSubmitting, onSubmit }: FormStateProps) {
  return (
    <VStack flex={1} px={6} pt={8} gap={6} align="stretch">
      {/* Icon and heading */}
      <VStack gap={4} align="center">
        <Box
          p={4}
          borderRadius="full"
          bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
          boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
        >
          <Heart size={32} color="white" fill="white" />
        </Box>
        <VStack gap={1}>
          <Text fontSize="lg" fontWeight="700" color="#f5f0eb" textAlign="center">
            Share what's on your heart
          </Text>
          <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)" textAlign="center">
            Your request will be shared with our prayer team
          </Text>
        </VStack>
      </VStack>

      {/* Error message */}
      {error && (
        <Box p={3} bg="rgba(239, 68, 68, 0.1)" borderRadius="xl">
          <Text color="#ef4444" fontSize="sm" textAlign="center">{error}</Text>
        </Box>
      )}

      {/* Text area */}
      <Box flex={1}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your prayer request here..."
          rows={6}
          style={{
            width: '100%',
            padding: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            color: '#f5f0eb',
            fontSize: '15px',
            lineHeight: '1.6',
            resize: 'none',
            outline: 'none',
          }}
        />
      </Box>

      {/* Submit button */}
      <Box pb="calc(env(safe-area-inset-bottom, 0px) + 24px)">
        <Box
          as="button"
          w="100%"
          py={4}
          bg={text.trim() ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.1)'}
          color={text.trim() ? 'white' : 'rgba(255, 255, 255, 0.4)'}
          borderRadius="xl"
          fontSize="md"
          fontWeight="600"
          transition="all 0.2s"
          _hover={text.trim() ? { opacity: 0.9 } : {}}
          onClick={onSubmit}
          _disabled={{ opacity: 0.6, pointerEvents: 'none' }}
          aria-disabled={!text.trim() || isSubmitting}
          opacity={!text.trim() || isSubmitting ? 0.6 : 1}
          pointerEvents={!text.trim() || isSubmitting ? 'none' : 'auto'}
        >
          {isSubmitting ? (
            <HStack justify="center" gap={2}>
              <Spinner size="sm" />
              <Text>Submitting...</Text>
            </HStack>
          ) : (
            'Submit Prayer Request'
          )}
        </Box>
      </Box>
    </VStack>
  );
}

