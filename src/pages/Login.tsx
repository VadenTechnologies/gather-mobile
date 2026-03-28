/**
 * Login Screen
 * Warm and personal - like being welcomed back by name
 * Not corporate, not cold - inviting
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Input, Button, Spinner } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const MotionVStack = motion.create(VStack);

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, church } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password');
      return;
    }

    setError('');
    try {
      await login(email, password);
      navigate('/home');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
    }
  };

  return (
    <Box minH="100vh" bg="bg.canvas" position="relative">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-10%"
        left="50%"
        transform="translateX(-50%)"
        width="120%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 70%)"
        opacity={0.06}
        pointerEvents="none"
      />

      {/* Header */}
      <HStack
        pt="calc(var(--safe-area-top) + 1rem)"
        px={4}
        pb={4}
        justify="space-between"
      >
        <Button
          variant="ghost"
          p={2}
          onClick={() => navigate(-1)}
          color="text.secondary"
        >
          <ArrowLeft size={24} />
        </Button>
        <Box w={10} />
      </HStack>

      {/* Content */}
      <MotionVStack
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        px={6}
        pt={8}
        gap={8}
      >
        {/* Welcome text */}
        <VStack gap={2} textAlign="center">
          <Text fontSize="2xl" fontWeight="700" color="text.primary">
            Welcome back
          </Text>
          <Text color="text.secondary">
            Sign in to {church?.name || 'your church'}
          </Text>
        </VStack>

        {/* Form */}
        <VStack w="100%" gap={4}>
          <VStack w="100%" gap={2} align="start">
            <Text fontSize="sm" fontWeight="500" color="text.muted">
              Email
            </Text>
            <Input
              w="100%"
              h="52px"
              px={4}
              bg="bg.surface"
              border="1px solid"
              borderColor="border.default"
              borderRadius="xl"
              fontSize="md"
              placeholder="you@example.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'glow' }}
            />
          </VStack>

          <VStack w="100%" gap={2} align="start">
            <Text fontSize="sm" fontWeight="500" color="text.muted">
              Password
            </Text>
            <Box position="relative" w="100%">
              <Input
                w="100%"
                h="52px"
                px={4}
                bg="bg.surface"
                border="1px solid"
                borderColor="border.default"
                borderRadius="xl"
                fontSize="md"
                placeholder="••••••••"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'glow' }}
                pr="48px"
              />
              <Button
                position="absolute"
                right={2}
                top="50%"
                transform="translateY(-50%)"
                variant="ghost"
                p={2}
                color="text.muted"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </Button>
            </Box>
          </VStack>

          {error && (
            <Text color="red.400" fontSize="sm" textAlign="center">
              {error}
            </Text>
          )}

          <Button
            w="100%"
            h="52px"
            mt={4}
            fontSize="md"
            fontWeight="600"
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
            color="white"
            borderRadius="xl"
            boxShadow="glow"
            disabled={isLoading}
            onClick={handleLogin}
          >
            {isLoading ? <Spinner size="sm" /> : 'Sign In'}
          </Button>
        </VStack>
      </MotionVStack>
    </Box>
  );
}

