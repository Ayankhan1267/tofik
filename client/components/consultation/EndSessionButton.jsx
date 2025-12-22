'use client';

import { useEndSession } from '@/hooks/useConsultations';
import { Button } from '@/components/ui/button';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';

const EndSessionButton = ({ sessionId }) => {
    const router = useRouter();
    const { mutate: endSession, isLoading } = useEndSession();

    const handleEndSession = () => {
        endSession(sessionId, {
            onSuccess: () => {
                // On success, redirect the specialist, perhaps to their dashboard
                router.push('/specialist/my-patients');
            }
        });
    };

    return (
        <Button
            onClick={handleEndSession}
            disabled={isLoading}
            variant="destructive"
            className="absolute top-4 right-20 z-50" // Position it somewhere visible
        >
            {isLoading ? <Loader className="h-4 w-4 animate-spin" /> : 'Mark Complete Session'}
        </Button>
    );
};

export default EndSessionButton;
