'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { consultationService } from '@/services/consultationService';
import { useIsAuthenticated } from '@/hooks/useAuth';
import { Loader } from 'lucide-react';
import VideoCall from '@/components/consultation/VideoCall'; 

const VideoSessionPage = () => {
    const { user, isLoading: authLoading } = useIsAuthenticated();
    const params = useParams();
    const [sessionData, setSessionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // The slug is an array, e.g., ['sessionId', 'sessionToken']. We need the token.
    const sessionToken = params.slug?.[1];

    useEffect(() => {
        if (authLoading) {
            return; // Wait for authentication to resolve
        }
        if (!user) {
            setError('You must be logged in to join a session.');
            setLoading(false);
            return;
        }
        if (!sessionToken) {
            setError('Session token is missing.');
            setLoading(false);
            return;
        }

        const join = async () => {
            try {
                setLoading(true);
                const response = await consultationService.joinSession(sessionToken);
                if (response.success) {
                    setSessionData(response.data);
                } else {
                    setError(response.message || 'Failed to join session.');
                }
            } catch (err) {
                setError(err.message || 'An error occurred while joining the session.');
            } finally {
                setLoading(false);
            }
        };

        join();
    }, [sessionToken, user, authLoading]);

    if (loading || authLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader className="h-10 w-10 animate-spin" />
                <p className="ml-4 text-lg">Preparing your session...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-screen w-full items-center justify-center text-red-500">
                <p>{error}</p>
            </div>
        );
    }

    if (!sessionData || !sessionData.stream) {
        return (
            <div className="flex h-screen w-full items-center justify-center text-red-500">
                <p>Failed to retrieve stream details for the session.</p>
            </div>
        );
    }

    return (
        <VideoCall
            apiKey={sessionData.stream.apiKey}
            callId={sessionData.stream.callId}
            token={sessionData.stream.token}
            user={user}
            sessionInfo={sessionData}
        />
    );
};

export default VideoSessionPage;
