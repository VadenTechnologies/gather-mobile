/**
 * Event Detail Page
 * View event details and RSVP
 */

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { ChevronLeft, Calendar, Clock, MapPin, Users, Check, HelpCircle, X, CalendarPlus } from 'lucide-react';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { useEventDetails, useRsvpToEvent, useEventRSVPs } from '@/hooks/useEvents';
import { addToCalendar, createCalendarEventFromGroupEvent } from '@/utils/calendar';
import type { RSVPStatus } from '@/types';

export default function EventDetail() {
  const { groupId, eventId } = useParams<{ groupId: string; eventId: string }>();
  const navigate = useNavigate();
  const [addingToCalendar, setAddingToCalendar] = useState(false);
  const [calendarAdded, setCalendarAdded] = useState(false);

  const { data: event, isLoading } = useEventDetails(eventId);
  const { data: rsvpsData } = useEventRSVPs(eventId, 'going');
  const rsvpMutation = useRsvpToEvent();

  const goingMembers = rsvpsData?.rsvps || [];

  const handleAddToCalendar = async () => {
    if (!event) return;
    setAddingToCalendar(true);
    try {
      const calendarEvent = createCalendarEventFromGroupEvent({
        title: event.title,
        description: event.description,
        location: event.location,
        eventDate: event.eventDate,
      });
      await addToCalendar(calendarEvent);
      setCalendarAdded(true);
      // Reset after a few seconds
      setTimeout(() => setCalendarAdded(false), 3000);
    } catch (error) {
      console.error('Failed to add to calendar:', error);
    } finally {
      setAddingToCalendar(false);
    }
  };

  if (isLoading) {
    return (
      <Box minH="100vh" bg="#0c0a0f" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="lg" color="var(--church-primary)" />
          <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">Loading event...</Text>
        </VStack>
      </Box>
    );
  }

  if (!event) {
    return (
      <Box minH="100vh" bg="#0c0a0f" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Text color="#f5f0eb" fontSize="lg">Event not found</Text>
          <Box
            as="button"
            px={4}
            py={2}
            bg="var(--church-primary)"
            borderRadius="lg"
            color="white"
            fontSize="sm"
            onClick={() => navigate(`/groups/${groupId}`)}
          >
            Back to Group
          </Box>
        </VStack>
      </Box>
    );
  }

  const eventDate = new Date(event.eventDate);
  const isPastEvent = isPast(eventDate);

  const getDateLabel = () => {
    if (isToday(eventDate)) return 'Today';
    if (isTomorrow(eventDate)) return 'Tomorrow';
    return format(eventDate, 'EEEE, MMMM d, yyyy');
  };

  const handleRSVP = async (status: RSVPStatus) => {
    if (!eventId) return;
    await rsvpMutation.mutateAsync({ eventId, status });
  };

  const rsvpButtons: { status: RSVPStatus; label: string; icon: React.ReactNode; color: string }[] = [
    { status: 'going', label: 'Going', icon: <Check size={18} />, color: '#4CAF50' },
    { status: 'maybe', label: 'Maybe', icon: <HelpCircle size={18} />, color: '#FF9800' },
    { status: 'notGoing', label: "Can't Go", icon: <X size={18} />, color: '#f44336' },
  ];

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
          <Box
            as="button"
            p={2}
            ml={-2}
            color="rgba(255, 255, 255, 0.6)"
            onClick={() => navigate(`/groups/${groupId}`)}
          >
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
            {event.group?.name}
          </Text>
          <Box w="40px" />
        </HStack>
      </Box>

      {/* Event Poster */}
      {event.posterUrl && (
        <Box px={4} mb={4}>
          <Box
            borderRadius="2xl"
            overflow="hidden"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
          >
            <img
              src={event.posterUrl}
              alt={event.title}
              style={{ width: '100%', height: 'auto', maxHeight: '300px', objectFit: 'cover' }}
            />
          </Box>
        </Box>
      )}

      {/* Content */}
      <Box px={4} pb={32}>
        <VStack align="stretch" gap={5}>
          {/* Title */}
          <Text fontSize="2xl" fontWeight="700" color="#f5f0eb">
            {event.title}
          </Text>

          {/* Date & Time Card */}
          <Box
            p={4}
            bg="rgba(255, 255, 255, 0.03)"
            borderRadius="xl"
            border="1px solid rgba(255, 255, 255, 0.06)"
          >
            <HStack gap={4}>
              <Box
                p={3}
                borderRadius="xl"
                bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              >
                <Calendar size={24} color="white" />
              </Box>
              <VStack align="start" gap={0.5}>
                <Text fontSize="md" fontWeight="600" color="#f5f0eb">
                  {getDateLabel()}
                </Text>
                <HStack gap={1.5}>
                  <Clock size={14} color="rgba(255, 255, 255, 0.4)" />
                  <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
                    {format(eventDate, 'h:mm a')}
                  </Text>
                </HStack>
              </VStack>
            </HStack>
          </Box>

          {/* Location */}
          {event.location && (
            <Box
              p={4}
              bg="rgba(255, 255, 255, 0.03)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.06)"
            >
              <HStack gap={4}>
                <Box
                  p={3}
                  borderRadius="xl"
                  bg="rgba(255, 255, 255, 0.05)"
                >
                  <MapPin size={24} color="rgba(255, 255, 255, 0.6)" />
                </Box>
                <Text fontSize="md" color="rgba(255, 255, 255, 0.8)">
                  {event.location}
                </Text>
              </HStack>
            </Box>
          )}

          {/* Description */}
          {event.description && (
            <Box
              p={4}
              bg="rgba(255, 255, 255, 0.03)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.06)"
            >
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs" fontWeight="600" mb={2} textTransform="uppercase">
                About
              </Text>
              <Text color="rgba(255, 255, 255, 0.7)" fontSize="sm" lineHeight="1.6">
                {event.description}
              </Text>
            </Box>
          )}

          {/* RSVP Buttons */}
          {!isPastEvent && (
            <Box>
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs" fontWeight="600" mb={3} textTransform="uppercase">
                RSVP
              </Text>
              <HStack gap={3}>
                {rsvpButtons.map(({ status, label, icon, color }) => (
                  <Box
                    key={status}
                    as="button"
                    flex={1}
                    py={3}
                    borderRadius="xl"
                    bg={event.userRsvpStatus === status ? `${color}20` : 'rgba(255, 255, 255, 0.03)'}
                    border="1px solid"
                    borderColor={event.userRsvpStatus === status ? color : 'rgba(255, 255, 255, 0.06)'}
                    color={event.userRsvpStatus === status ? color : 'rgba(255, 255, 255, 0.5)'}
                    display="flex"
                    flexDir="column"
                    alignItems="center"
                    gap={1}
                    transition="all 0.2s"
                    opacity={rsvpMutation.isPending ? 0.7 : 1}
                    _hover={{ borderColor: color, color: color }}
                    onClick={() => handleRSVP(status)}
                    pointerEvents={rsvpMutation.isPending ? 'none' : 'auto'}
                  >
                    {icon}
                    <Text fontSize="xs" fontWeight="500">
                      {label}
                    </Text>
                  </Box>
                ))}
              </HStack>

              {/* Add to Calendar Button */}
              <Box
                as="button"
                w="100%"
                py={3}
                mt={3}
                borderRadius="xl"
                bg={calendarAdded ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 255, 255, 0.03)'}
                border="1px solid"
                borderColor={calendarAdded ? '#4CAF50' : 'rgba(255, 255, 255, 0.06)'}
                color={calendarAdded ? '#4CAF50' : 'rgba(255, 255, 255, 0.5)'}
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={2}
                transition="all 0.2s"
                opacity={addingToCalendar ? 0.7 : 1}
                _hover={{ borderColor: 'var(--church-primary)', color: 'var(--church-primary)' }}
                onClick={handleAddToCalendar}
                pointerEvents={addingToCalendar ? 'none' : 'auto'}
              >
                {addingToCalendar ? (
                  <Spinner size="sm" />
                ) : (
                  <CalendarPlus size={18} />
                )}
                <Text fontSize="sm" fontWeight="500">
                  {calendarAdded ? 'Added to Calendar!' : 'Add to Calendar'}
                </Text>
              </Box>
            </Box>
          )}

          {/* Going Members */}
          {goingMembers.length > 0 && (
            <Box>
              <HStack justify="space-between" mb={3}>
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs" fontWeight="600" textTransform="uppercase">
                  Who's Going
                </Text>
                <HStack gap={1}>
                  <Users size={14} color="rgba(255, 255, 255, 0.4)" />
                  <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs">
                    {event.goingCount}
                  </Text>
                </HStack>
              </HStack>
              <HStack gap={-2} flexWrap="wrap">
                {goingMembers.slice(0, 8).map((rsvp, index) => (
                  <Box
                    key={rsvp.id}
                    w="40px"
                    h="40px"
                    borderRadius="full"
                    bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                    border="2px solid #0c0a0f"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    overflow="hidden"
                    ml={index > 0 ? -2 : 0}
                    zIndex={10 - index}
                  >
                    {rsvp.profile.photoUrl ? (
                      <img src={rsvp.profile.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Text fontSize="sm" fontWeight="600" color="white">
                        {rsvp.profile.firstName?.charAt(0)?.toUpperCase() || '?'}
                      </Text>
                    )}
                  </Box>
                ))}
                {(event.goingCount || 0) > 8 && (
                  <Box
                    w="40px"
                    h="40px"
                    borderRadius="full"
                    bg="rgba(255, 255, 255, 0.1)"
                    border="2px solid #0c0a0f"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    ml={-2}
                  >
                    <Text fontSize="xs" fontWeight="600" color="rgba(255, 255, 255, 0.6)">
                      +{(event.goingCount || 0) - 8}
                    </Text>
                  </Box>
                )}
              </HStack>
            </Box>
          )}
        </VStack>
      </Box>
    </Box>
  );
}

