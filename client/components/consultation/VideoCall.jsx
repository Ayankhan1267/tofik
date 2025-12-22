import { useEffect, useState } from 'react';
import {
    CallControls,
    CallingState,
    SpeakerLayout,
    StreamCall,
    StreamTheme,
    StreamVideo,
    StreamVideoClient,
    useCallStateHooks,
} from '@stream-io/video-react-sdk';
import { useRouter } from 'next/navigation';
import EndSessionButton from './EndSessionButton';

// Import the Stream styles
import '@stream-io/video-react-sdk/dist/css/styles.css';

const MyVideoUI = ({ user, sessionInfo }) => {
    const router = useRouter();
    const { useCallCallingState } = useCallStateHooks();
    const callingState = useCallCallingState();

    if (callingState !== CallingState.JOINED) {
        return (
            <div className="flex h-full w-full items-center justify-center text-white">
                <p className="text-lg">Joining call...</p>
            </div>
        );
    }

    return (
        <StreamTheme className="dark text-white relative h-full w-full">
            <SpeakerLayout />
            {/* Controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <CallControls onLeave={() => router.push(user?.role === 'skin-specialist' ? '/specialist/my-patients' : '/')} controls={['toggleMicrophone', 'toggleCamera', 'hangup']} />
            </div>

            {/* End Session Button for Specialist */}
            {user?.role === 'skin-specialist' && (
                <div className="absolute top-4 right-4">
                    <EndSessionButton sessionId={sessionInfo._id} />
                </div>
            )}
        </StreamTheme>
    );
};

const VideoCall = ({ apiKey, token, callId, user, sessionInfo }) => {
    const [client, setClient] = useState(null);
    const [call, setCall] = useState(null);

    useEffect(() => {
        if (!apiKey || !token || !callId || !user) return;

        const videoClient = new StreamVideoClient({
            apiKey,
            user: {
                id: user._id,
                name: user.firstName || user.name || 'User',
                image: user.profilePhoto,
            },
            token,
        });

        const videoCall = videoClient.call('default', callId);
        videoCall.join({
            create: true,
            data: {
                constraints: {
                    video: {
                        width: 640,
                        height: 480,
                        frameRate: 15,
                    },
                    audio: true,
                },
            },
        });

        setClient(videoClient);
        setCall(videoCall);

        // Cleanup function
        return () => {
            videoCall.leave().then(() => videoClient.disconnectUser());
            setClient(null);
            setCall(null);
        };
    }, [apiKey, token, callId, user]); // Dependencies ensure this runs only once

    if (!client || !call) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-900 text-white">
                <p className="text-lg">Initializing video session...</p>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen bg-gray-900">
            <StreamVideo client={client}>
                <StreamCall call={call}>
                    <div className="h-full w-full">
                        <MyVideoUI user={user} sessionInfo={sessionInfo} />
                    </div>                
                    </StreamCall>
            </StreamVideo>
        </div>
    );
};

export default VideoCall;
