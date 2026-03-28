/**
 * Welcome Screen
 * The first thing users see - branded with THEIR church's identity
 * Stained glass aesthetic - warm, glassy, spacious
 */

import { Box, VStack, Text } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const MotionBox = motion.create(Box);

export default function Welcome() {
  const navigate = useNavigate();
  const { church, branding } = useAuthStore();

  return (
    <Box
      minH="100vh"
      bg="#0c0a0f"
      position="relative"
      overflow="hidden"
      display="flex"
      flexDirection="column"
    >
      {/* Stained glass ambient glow - top */}
      <Box
        position="absolute"
        top="-30%"
        left="50%"
        transform="translateX(-50%)"
        width="200%"
        height="70%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.12}
        pointerEvents="none"
        filter="blur(60px)"
      />

      {/* Secondary accent glow */}
      <Box
        position="absolute"
        bottom="10%"
        right="-20%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-accent) 0%, transparent 70%)"
        opacity={0.08}
        pointerEvents="none"
        filter="blur(80px)"
      />

      {/* Subtle noise texture overlay */}
      <Box
        position="absolute"
        inset={0}
        opacity={0.02}
        background="repeating-radial-gradient(circle at 50% 50%, transparent 0, rgba(255,255,255,0.03) 1px, transparent 2px)"
        backgroundSize="4px 4px"
        pointerEvents="none"
      />

      {/* Main content */}
      <VStack
        flex={1}
        justify="center"
        align="center"
        px={8}
        pt="calc(var(--safe-area-top) + 2rem)"
        gap={0}
        position="relative"
      >
        {/* Church Logo with stained glass glow */}
        <MotionBox
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          mb={8}
          position="relative"
        >
          {/* Outer glow ring */}
          <Box
            position="absolute"
            inset="-16px"
            borderRadius="3xl"
            background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            opacity={0.15}
            filter="blur(20px)"
          />

          {/* Inner glow */}
          <Box
            position="absolute"
            inset="-4px"
            borderRadius="2xl"
            background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            opacity={0.3}
            filter="blur(8px)"
          />

          {/* Glass container with accent tint */}
          <Box
            position="relative"
            w="120px"
            h="120px"
            borderRadius="2xl"
            overflow="hidden"
            bg="linear-gradient(135deg, var(--glass-accent-bg) 0%, rgba(255, 255, 255, 0.04) 100%)"
            backdropFilter="blur(20px)"
            border="1px solid var(--glass-accent-border)"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
          >
            {/* Top highlight with accent */}
            <Box
              position="absolute"
              top={0}
              left="10%"
              right="10%"
              height="1px"
              background="linear-gradient(90deg, transparent 0%, var(--church-accent) 50%, transparent 100%)"
              opacity={0.6}
            />

            {branding?.logoUrl || church?.logoUrl ? (
              <img
                src={branding?.logoUrl || church?.logoUrl}
                alt={church?.name || 'Church'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Box
                w="100%"
                h="100%"
                bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize="5xl" fontWeight="800" color="white" opacity={0.9}>
                  {church?.name?.charAt(0) || 'G'}
                </Text>
              </Box>
            )}
          </Box>
        </MotionBox>

        {/* Welcome text */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          textAlign="center"
        >
          <Text
            fontSize="3xl"
            fontWeight="700"
            lineHeight="1.3"
            color="#f5f0eb"
            letterSpacing="-0.02em"
          >
            Welcome to{' '}
            <Text
              as="span"
              background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              backgroundClip="text"
              color="transparent"
              display="block"
              mt={1}
            >
              {church?.name || 'Your Church'}
            </Text>
          </Text>
        </MotionBox>
      </VStack>

      {/* Bottom action area - accent-tinted glass card */}
      <MotionBox
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
        position="relative"
        mx={4}
        mb="calc(var(--safe-area-bottom) + 1.5rem)"
      >
        {/* Accent glow behind card */}
        <Box
          position="absolute"
          inset="-8px"
          borderRadius="3xl"
          background="var(--glass-accent-glow)"
          filter="blur(20px)"
          pointerEvents="none"
        />

        {/* Glass card container with accent tint */}
        <Box
          position="relative"
          bg="linear-gradient(135deg, var(--glass-accent-bg) 0%, rgba(255, 255, 255, 0.03) 100%)"
          backdropFilter="blur(24px)"
          borderRadius="2xl"
          border="1px solid var(--glass-accent-border)"
          p={5}
          boxShadow="0 8px 32px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.06)"
        >
          {/* Top glow accent */}
          <Box
            position="absolute"
            top={0}
            left="15%"
            right="15%"
            height="1px"
            background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
            opacity={0.4}
            borderRadius="full"
          />

          <VStack gap={3}>
            {/* Primary CTA */}
            <Box
              as="button"
              w="100%"
              h="56px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              gap={2}
              fontSize="md"
              fontWeight="600"
              color="white"
              bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
              borderRadius="xl"
              border="none"
              cursor="pointer"
              position="relative"
              overflow="hidden"
              boxShadow="0 4px 20px var(--shadow-glow-primary)"
              transition="all 0.3s ease"
              _hover={{
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 30px var(--shadow-glow-primary)',
              }}
              _active={{
                transform: 'translateY(0)',
              }}
              onClick={() => navigate('/signup')}
            >
              {/* Button shine effect */}
              <Box
                position="absolute"
                top={0}
                left={0}
                right={0}
                height="50%"
                background="linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 100%)"
                pointerEvents="none"
              />
              Get Started
              <ChevronRight size={20} />
            </Box>

            {/* Secondary CTA */}
            <Box
              as="button"
              w="100%"
              h="52px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontSize="md"
              fontWeight="500"
              color="rgba(245, 240, 235, 0.7)"
              bg="rgba(255, 255, 255, 0.03)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.08)"
              cursor="pointer"
              transition="all 0.3s ease"
              _hover={{
                bg: 'rgba(255, 255, 255, 0.06)',
                color: '#f5f0eb',
                borderColor: 'rgba(255, 255, 255, 0.12)',
              }}
              onClick={() => navigate('/login')}
            >
              I already have an account
            </Box>
          </VStack>
        </Box>
      </MotionBox>
    </Box>
  );
}

