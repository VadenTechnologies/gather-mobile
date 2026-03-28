/**
 * Report Sheet Component
 * Bottom sheet for reporting content
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { X, AlertTriangle, Check } from 'lucide-react';
import { useCreateReport, type ReportTargetType, type ReportReason } from '@/hooks/useReports';

interface ReportSheetProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
  targetLabel?: string;
}

const REPORT_REASONS: { value: ReportReason; label: string; description: string }[] = [
  { value: 'spam', label: 'Spam', description: 'Promotional or irrelevant content' },
  { value: 'harassment', label: 'Harassment', description: 'Bullying, threats, or personal attacks' },
  { value: 'inappropriate', label: 'Inappropriate', description: 'Offensive, vulgar, or adult content' },
  { value: 'misinformation', label: 'Misinformation', description: 'False or misleading information' },
  { value: 'other', label: 'Other', description: 'Something else not listed above' },
];

export default function ReportSheet({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetLabel = 'this content',
}: ReportSheetProps) {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const createReport = useCreateReport();

  const handleSubmit = async () => {
    if (!selectedReason) return;

    try {
      await createReport.mutateAsync({
        targetType,
        targetId,
        reason: selectedReason,
        details: details || undefined,
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
        setSubmitted(false);
        setSelectedReason(null);
        setDetails('');
      }, 2000);
    } catch (error) {
      console.error('Failed to submit report:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <Box
        position="fixed"
        inset={0}
        bg="rgba(0, 0, 0, 0.6)"
        zIndex={999}
        onClick={onClose}
      />

      {/* Sheet */}
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        bg="#1a1a1f"
        borderTopRadius="2xl"
        zIndex={1000}
        maxH="80vh"
        overflowY="auto"
        pb="env(safe-area-inset-bottom)"
      >
        {/* Handle */}
        <Box display="flex" justifyContent="center" pt={3} pb={2}>
          <Box w="40px" h="4px" bg="rgba(255, 255, 255, 0.2)" borderRadius="full" />
        </Box>

        {/* Header */}
        <HStack px={5} py={3} justify="space-between" borderBottom="1px solid rgba(255, 255, 255, 0.08)">
          <HStack gap={2}>
            <AlertTriangle size={20} color="#f56565" />
            <Text fontSize="lg" fontWeight="700" color="#f5f0eb">
              Report {targetLabel}
            </Text>
          </HStack>
          <Box as="button" p={2} color="rgba(255, 255, 255, 0.5)" onClick={onClose}>
            <X size={20} />
          </Box>
        </HStack>

        {submitted ? (
          <VStack py={12} gap={4}>
            <Box
              p={4}
              borderRadius="full"
              bg="rgba(72, 187, 120, 0.2)"
            >
              <Check size={32} color="#48bb78" />
            </Box>
            <Text color="#f5f0eb" fontWeight="600">
              Report Submitted
            </Text>
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" textAlign="center" px={8}>
              Thank you for helping keep our community safe. We'll review your report shortly.
            </Text>
          </VStack>
        ) : (
          <VStack align="stretch" p={5} gap={4}>
            <Text color="rgba(255, 255, 255, 0.6)" fontSize="sm">
              Why are you reporting this?
            </Text>

            {/* Reason options */}
            <VStack align="stretch" gap={2}>
              {REPORT_REASONS.map((reason) => (
                <Box
                  key={reason.value}
                  as="button"
                  p={4}
                  borderRadius="xl"
                  bg={selectedReason === reason.value ? 'rgba(var(--church-primary-rgb), 0.15)' : 'rgba(255, 255, 255, 0.05)'}
                  border={`1px solid ${selectedReason === reason.value ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.08)'}`}
                  textAlign="left"
                  transition="all 0.2s"
                  onClick={() => setSelectedReason(reason.value)}
                >
                  <Text color="#f5f0eb" fontWeight="600" fontSize="sm">
                    {reason.label}
                  </Text>
                  <Text color="rgba(255, 255, 255, 0.5)" fontSize="xs" mt={0.5}>
                    {reason.description}
                  </Text>
                </Box>
              ))}
            </VStack>

            {/* Optional details */}
            {selectedReason && (
              <Box>
                <Text color="rgba(255, 255, 255, 0.6)" fontSize="sm" mb={2}>
                  Additional details (optional)
                </Text>
                <textarea
                  style={{
                    width: '100%',
                    minHeight: '80px',
                    padding: '12px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    color: '#f5f0eb',
                    fontSize: '14px',
                    resize: 'none',
                    outline: 'none',
                  }}
                  placeholder="Provide more context..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </Box>
            )}

            {/* Submit button */}
            <Box
              as="button"
              w="100%"
              py={4}
              borderRadius="xl"
              bg={selectedReason && !createReport.isPending ? '#f56565' : 'rgba(255, 255, 255, 0.1)'}
              color={selectedReason && !createReport.isPending ? 'white' : 'rgba(255, 255, 255, 0.3)'}
              fontWeight="700"
              fontSize="md"
              transition="all 0.2s"
              opacity={!selectedReason || createReport.isPending ? 0.6 : 1}
              pointerEvents={!selectedReason || createReport.isPending ? 'none' : 'auto'}
              cursor={!selectedReason || createReport.isPending ? 'not-allowed' : 'pointer'}
              onClick={handleSubmit}
              _hover={selectedReason ? { bg: '#e53e3e' } : {}}
            >
              {createReport.isPending ? <Spinner size="sm" /> : 'Submit Report'}
            </Box>
          </VStack>
        )}
      </Box>
    </>
  );
}

