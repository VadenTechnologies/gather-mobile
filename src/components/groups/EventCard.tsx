/**
 * Event Card Component
 * Displays a group event in a list with poster, title, date/time
 */

import { useNavigate } from 'react-router-dom';
import { Box, HStack, VStack, Text } from '@chakra-ui/react';
import { Calendar, MapPin, Users, Check, Clock } from 'lucide-react';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import type { GroupEvent } from '@/types';

interface EventCardProps {
  event: GroupEvent;
  groupId: string;
}

export default function EventCard({ event, groupId }: EventCardProps) {
  const navigate = useNavigate();
  const eventDate = new Date(event.eventDate);
  const isPastEvent = isPast(eventDate);

  // Format date nicely
  const getDateLabel = () => {
    if (isToday(eventDate)) return 'Today';
    if (isTomorrow(eventDate)) return 'Tomorrow';
    return format(eventDate, 'EEE, MMM d');
  };

  const getTimeLabel = () => format(eventDate, 'h:mm a');

  return (
    <Box
      as="button"
      position="relative"
      bg="rgba(255, 255, 255, 0.03)"
      backdropFilter="blur(20px)"
      borderRadius="2xl"
      border="1px solid"
      borderColor={isPastEvent ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.06)'}
      overflow="hidden"
      boxShadow="0 4px 30px rgba(0, 0, 0, 0.15)"
      transition="all 0.3s ease"
      cursor="pointer"
      opacity={isPastEvent ? 0.6 : 1}
      onClick={() => navigate(`/groups/${groupId}/events/${event.id}`)}
      _hover={{
        borderColor: 'rgba(255, 255, 255, 0.12)',
        transform: 'translateY(-2px)',
        boxShadow: '0 8px 40px rgba(0, 0, 0, 0.2)',
      }}
      textAlign="left"
      w="100%"
    >
      {/* Top accent line */}
      <Box
        position="absolute"
        top={0}
        left="10%"
        right="10%"
        height="1px"
        background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
        opacity={0.3}
      />

      <HStack gap={0} align="stretch">
        {/* Poster/Image */}
        {event.posterUrl ? (
          <Box
            w="100px"
            minH="100px"
            flexShrink={0}
            overflow="hidden"
          >
            <img
              src={event.posterUrl}
              alt={event.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Box>
        ) : (
          <Box
            w="100px"
            minH="100px"
            flexShrink={0}
            background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            opacity={0.8}
          >
            <Calendar size={32} color="white" />
          </Box>
        )}

        {/* Content */}
        <VStack align="start" gap={2} p={4} flex={1} minW={0}>
          <Text
            fontSize="md"
            fontWeight="600"
            color="#f5f0eb"
            lineClamp={2}
            wordBreak="break-word"
          >
            {event.title}
          </Text>

          {/* Date & Time */}
          <HStack gap={3} wrap="wrap">
            <HStack gap={1.5}>
              <Calendar size={14} color="var(--church-primary)" />
              <Text fontSize="sm" color="rgba(255, 255, 255, 0.7)" fontWeight="500">
                {getDateLabel()}
              </Text>
            </HStack>
            <HStack gap={1.5}>
              <Clock size={14} color="rgba(255, 255, 255, 0.4)" />
              <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
                {getTimeLabel()}
              </Text>
            </HStack>
          </HStack>

          {/* Location */}
          {event.location && (
            <HStack gap={1.5}>
              <MapPin size={14} color="rgba(255, 255, 255, 0.4)" />
              <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)" lineClamp={1}>
                {event.location}
              </Text>
            </HStack>
          )}

          {/* RSVP count & user status */}
          <HStack gap={3} mt={1}>
            {event.goingCount !== undefined && event.goingCount > 0 && (
              <HStack gap={1}>
                <Users size={13} color="rgba(255, 255, 255, 0.4)" />
                <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                  {event.goingCount} going
                </Text>
              </HStack>
            )}
            {event.userRsvpStatus === 'going' && (
              <HStack gap={1} bg="rgba(76, 175, 80, 0.15)" px={2} py={0.5} borderRadius="full">
                <Check size={12} color="#4CAF50" />
                <Text fontSize="xs" color="#4CAF50" fontWeight="500">
                  You're going
                </Text>
              </HStack>
            )}
          </HStack>
        </VStack>
      </HStack>
    </Box>
  );
}

