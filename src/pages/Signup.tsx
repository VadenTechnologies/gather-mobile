/**
 * Signup Screen
 *
 * Two modes:
 * 1. PCO-First Flow (if church has Planning Center enabled):
 *    - Enter name → Find in PCO → Confirm identity → Set credentials
 * 2. Normal Flow (if no PCO):
 *    - Enter name, email, password → Create account
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Input, Button, Spinner, Image } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Check, User, Search, UserCheck, AlertCircle, ExternalLink } from 'lucide-react';
import { useAuthStore, CHURCH_ID } from '@/store/authStore';
import Parse from '@/lib/parse';

const MotionVStack = motion.create(VStack);

// PCO Person match from backend
interface PCOMatch {
  id: string;
  pcoPersonId: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  emailHint: string | null;
}

// Signup flow steps for PCO mode
type SignupStep = 'find' | 'select' | 'credentials' | 'not-found';

export default function Signup() {
  const navigate = useNavigate();
  const { signup, isLoading, church, branding } = useAuthStore();

  // Check if church has Planning Center enabled
  const pcoEnabled = branding?.pcoEnabled ?? false;
  const pcoMemberSignupUrl = branding?.pcoMemberSignupUrl;

  // Multi-step flow (only used when PCO is enabled)
  const [step, setStep] = useState<SignupStep>('find');

  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // PCO matching state
  const [pcoMatches, setPcoMatches] = useState<PCOMatch[]>([]);
  const [selectedPcoPerson, setSelectedPcoPerson] = useState<PCOMatch | null>(null);
  const [searching, setSearching] = useState(false);

  // Display name from selected PCO person or entered name
  const displayName = selectedPcoPerson
    ? `${selectedPcoPerson.firstName} ${selectedPcoPerson.lastName}`
    : `${firstName} ${lastName}`.trim();

  // Step 1: Find user in PCO
  const handleFindMe = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your full name');
      return;
    }

    setError('');
    setSearching(true);

    console.log('[Signup] Searching for PCO match:', {
      churchId: CHURCH_ID,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      pcoEnabled,
      pcoMemberSignupUrl
    });

    try {
      const result = await Parse.Cloud.run('pcoFindMatchesByName', {
        churchId: CHURCH_ID,
        firstName: firstName.trim(),
        lastName: lastName.trim()
      });

      console.log('[Signup] PCO search result:', result);

      if (result.noPCO) {
        console.warn('[Signup] Church does not have PCO connected');
      }

      if (result.matches && result.matches.length > 0) {
        console.log('[Signup] Found matches:', result.matches);
        setPcoMatches(result.matches);
        setStep('select');
      } else {
        console.log('[Signup] No matches found, showing not-found step');
        setStep('not-found');
      }
    } catch (err) {
      console.error('[Signup] PCO search failed:', err);
      setError('Unable to search church records. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  // Step 2: User selects their profile from matches
  const handleSelectPerson = (person: PCOMatch) => {
    setSelectedPcoPerson(person);
    setStep('credentials');
  };

  // Step 3: Create account with credentials
  const handleCreateAccount = async () => {
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (!selectedPcoPerson) {
      setError('Please select your profile first');
      setStep('find');
      return;
    }

    setError('');
    try {
      await signup(email, password, displayName, {
        firstName: selectedPcoPerson.firstName,
        lastName: selectedPcoPerson.lastName,
        pcoPersonId: selectedPcoPerson.pcoPersonId
      });
      navigate('/home');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Signup failed';
      setError(message);
    }
  };

  // Go back to previous step (PCO flow)
  const handleBack = () => {
    setError('');
    if (step === 'select' || step === 'not-found') {
      setStep('find');
    } else if (step === 'credentials') {
      setStep('select');
    }
  };

  // Normal signup (no PCO)
  const handleNormalSignup = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setError('');
    try {
      await signup(email, password, displayName, {
        firstName: firstName.trim(),
        lastName: lastName.trim()
      });
      navigate('/home');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Signup failed';
      setError(message);
    }
  };

  // Open PCO member signup URL in browser
  const openPcoSignup = () => {
    if (pcoMemberSignupUrl) {
      window.open(pcoMemberSignupUrl, '_blank');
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
          onClick={!pcoEnabled || step === 'find' ? () => navigate(-1) : handleBack}
          color="text.secondary"
        >
          <ArrowLeft size={24} />
        </Button>
        <Box w={10} />
      </HStack>

      {/* ===== NORMAL SIGNUP (No PCO) ===== */}
      {!pcoEnabled && (
        <MotionVStack
          key="normal-signup"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          px={6}
          pt={4}
          gap={6}
        >
          <VStack gap={2} textAlign="center">
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              Join {church?.name || 'the community'}
            </Text>
            <Text color="text.secondary">
              Create your account to get connected
            </Text>
          </VStack>

          <VStack w="100%" gap={4}>
            <HStack w="100%" gap={3}>
              <VStack w="100%" gap={2} align="start">
                <Text fontSize="sm" fontWeight="500" color="text.muted">
                  First Name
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
                  placeholder="First"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'glow' }}
                />
              </VStack>
              <VStack w="100%" gap={2} align="start">
                <Text fontSize="sm" fontWeight="500" color="text.muted">
                  Last Name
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
                  placeholder="Last"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'glow' }}
                />
              </VStack>
            </HStack>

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
                  placeholder="At least 8 characters"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleNormalSignup()}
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
              mt={2}
              fontSize="md"
              fontWeight="600"
              bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
              color="white"
              borderRadius="xl"
              boxShadow="glow"
              disabled={isLoading}
              onClick={handleNormalSignup}
            >
              {isLoading ? <Spinner size="sm" /> : 'Create Account'}
            </Button>

            <Button
              w="100%"
              h="48px"
              fontSize="sm"
              fontWeight="500"
              bg="transparent"
              color="text.secondary"
              borderRadius="xl"
              _hover={{ color: 'text.primary' }}
              onClick={() => navigate('/login')}
            >
              Already have an account? Sign in
            </Button>
          </VStack>
        </MotionVStack>
      )}

      {/* ===== PCO SIGNUP FLOW ===== */}

      {/* Step 1: Find Me */}
      {pcoEnabled && step === 'find' && (
        <MotionVStack
          key="find"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.3 }}
          px={6}
          pt={4}
          gap={6}
        >
          <VStack gap={2} textAlign="center">
            <Box
              w="64px"
              h="64px"
              borderRadius="full"
              bg="var(--church-primary)"
              opacity={0.1}
              display="flex"
              alignItems="center"
              justifyContent="center"
              mb={2}
            >
              <Search size={32} color="var(--church-primary)" />
            </Box>
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              Find Your Profile
            </Text>
            <Text color="text.secondary" px={4}>
              Enter your name as it appears in {church?.name || 'the church'}'s records
            </Text>
          </VStack>

          <VStack w="100%" gap={4}>
            <HStack w="100%" gap={3}>
              <VStack w="100%" gap={2} align="start">
                <Text fontSize="sm" fontWeight="500" color="text.muted">
                  First Name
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
                  placeholder="First"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'glow' }}
                />
              </VStack>
              <VStack w="100%" gap={2} align="start">
                <Text fontSize="sm" fontWeight="500" color="text.muted">
                  Last Name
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
                  placeholder="Last"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFindMe()}
                  _focus={{ borderColor: 'var(--church-primary)', boxShadow: 'glow' }}
                />
              </VStack>
            </HStack>

            {error && (
              <Text color="red.400" fontSize="sm" textAlign="center">
                {error}
              </Text>
            )}

            <Button
              w="100%"
              h="52px"
              mt={2}
              fontSize="md"
              fontWeight="600"
              bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
              color="white"
              borderRadius="xl"
              boxShadow="glow"
              disabled={searching}
              onClick={handleFindMe}
            >
              {searching ? <Spinner size="sm" /> : 'Find Me'}
            </Button>

            <Button
              w="100%"
              h="48px"
              fontSize="sm"
              fontWeight="500"
              bg="transparent"
              color="text.secondary"
              borderRadius="xl"
              _hover={{ color: 'text.primary' }}
              onClick={() => navigate('/login')}
            >
              Already have an account? Sign in
            </Button>
          </VStack>
        </MotionVStack>
      )}

      {/* Step 2: Select Your Profile */}
      {pcoEnabled && step === 'select' && (
        <MotionVStack
          key="select"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          px={6}
          pt={4}
          gap={6}
        >
          <VStack gap={2} textAlign="center">
            <Box
              w="64px"
              h="64px"
              borderRadius="full"
              bg="green.500"
              opacity={0.1}
              display="flex"
              alignItems="center"
              justifyContent="center"
              mb={2}
            >
              <UserCheck size={32} color="var(--chakra-colors-green-500)" />
            </Box>
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              We Found You!
            </Text>
            <Text color="text.secondary">
              Select your profile to continue
            </Text>
          </VStack>

          <VStack w="100%" gap={3}>
            {pcoMatches.map((person) => (
              <HStack
                key={person.id}
                w="100%"
                p={4}
                bg="bg.surface"
                borderRadius="xl"
                cursor="pointer"
                border="2px solid"
                borderColor="transparent"
                _hover={{ borderColor: 'var(--church-primary)', bg: 'bg.elevated' }}
                onClick={() => handleSelectPerson(person)}
              >
                {person.photoUrl ? (
                  <Image
                    src={person.photoUrl}
                    w="56px"
                    h="56px"
                    borderRadius="full"
                    objectFit="cover"
                  />
                ) : (
                  <Box
                    w="56px"
                    h="56px"
                    borderRadius="full"
                    bg="bg.muted"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <User size={28} color="var(--chakra-colors-text-muted)" />
                  </Box>
                )}
                <VStack align="start" gap={0} flex={1}>
                  <Text fontWeight="600" fontSize="lg" color="text.primary">
                    {person.firstName} {person.lastName}
                  </Text>
                  {person.emailHint && (
                    <Text fontSize="sm" color="text.muted">
                      {person.emailHint}
                    </Text>
                  )}
                </VStack>
                <Box color="var(--church-primary)">
                  <Check size={24} />
                </Box>
              </HStack>
            ))}
          </VStack>

          <Button
            w="100%"
            h="48px"
            fontSize="sm"
            fontWeight="500"
            bg="transparent"
            color="text.secondary"
            borderRadius="xl"
            _hover={{ color: 'text.primary' }}
            onClick={() => setStep('not-found')}
          >
            None of these are me
          </Button>
        </MotionVStack>
      )}

      {/* Step 3: Create Credentials */}
      {pcoEnabled && step === 'credentials' && selectedPcoPerson && (
        <MotionVStack
          key="credentials"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          px={6}
          pt={4}
          gap={6}
        >
          <VStack gap={3} textAlign="center">
            {selectedPcoPerson.photoUrl ? (
              <Image
                src={selectedPcoPerson.photoUrl}
                w="80px"
                h="80px"
                borderRadius="full"
                objectFit="cover"
                border="3px solid"
                borderColor="green.500"
              />
            ) : (
              <Box
                w="80px"
                h="80px"
                borderRadius="full"
                bg="bg.muted"
                display="flex"
                alignItems="center"
                justifyContent="center"
                border="3px solid"
                borderColor="green.500"
              >
                <User size={40} color="var(--chakra-colors-text-muted)" />
              </Box>
            )}
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              Welcome, {selectedPcoPerson.firstName}!
            </Text>
            <Text color="text.secondary">
              Set up your login credentials
            </Text>
          </VStack>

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
                  placeholder="At least 8 characters"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateAccount()}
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
              mt={2}
              fontSize="md"
              fontWeight="600"
              bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
              color="white"
              borderRadius="xl"
              boxShadow="glow"
              disabled={isLoading}
              onClick={handleCreateAccount}
            >
              {isLoading ? <Spinner size="sm" /> : 'Create Account'}
            </Button>
          </VStack>
        </MotionVStack>
      )}

      {/* Not Found State */}
      {pcoEnabled && step === 'not-found' && (
        <MotionVStack
          key="not-found"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          px={6}
          pt={4}
          gap={6}
        >
          <VStack gap={3} textAlign="center">
            <Box
              w="64px"
              h="64px"
              borderRadius="full"
              bg="orange.500"
              opacity={0.1}
              display="flex"
              alignItems="center"
              justifyContent="center"
              mb={2}
            >
              <AlertCircle size={32} color="var(--chakra-colors-orange-500)" />
            </Box>
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              We Couldn't Find You
            </Text>
            <Text color="text.secondary" px={4}>
              Your name wasn't found in {church?.name || 'the church'}'s records.
              {pcoMemberSignupUrl
                ? " You can become a member to get access."
                : " Please contact the church to become a member."}
            </Text>
          </VStack>

          <VStack w="100%" gap={3}>
            {pcoMemberSignupUrl && (
              <Button
                w="100%"
                h="52px"
                fontSize="md"
                fontWeight="600"
                bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
                color="white"
                borderRadius="xl"
                boxShadow="glow"
                onClick={openPcoSignup}
              >
                <HStack gap={2}>
                  <Text>Become a Member</Text>
                  <ExternalLink size={18} />
                </HStack>
              </Button>
            )}

            <Button
              w="100%"
              h="48px"
              fontSize="sm"
              fontWeight="500"
              bg={pcoMemberSignupUrl ? 'transparent' : 'bg.surface'}
              border={pcoMemberSignupUrl ? 'none' : '1px solid'}
              borderColor="border.default"
              color="text.secondary"
              borderRadius="xl"
              _hover={{ color: 'text.primary' }}
              onClick={() => setStep('find')}
            >
              Try a Different Name
            </Button>

            <Button
              w="100%"
              h="48px"
              fontSize="sm"
              fontWeight="500"
              bg="transparent"
              color="text.secondary"
              borderRadius="xl"
              _hover={{ color: 'text.primary' }}
              onClick={() => navigate('/login')}
            >
              Already have an account? Sign in
            </Button>
          </VStack>
        </MotionVStack>
      )}
    </Box>
  );
}

