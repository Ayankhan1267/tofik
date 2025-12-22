'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import Webcam from 'react-webcam'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useUploadFile } from '@/hooks/useUpload'
import { ArrowLeft, Upload, Camera, X, Loader2 } from 'lucide-react'

// Function to convert base64 to File object
const dataURLtoFile = (dataurl, filename) => {
    let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

const ImageStep = ({ onNext, onBack, formData }) => {
    const [images, setImages] = useState(formData.images || [])
    const [isCameraOpen, setIsCameraOpen] = useState(false)
    const [capturedImage, setCapturedImage] = useState(null)
    const [uploading, setUploading] = useState(null) // can be 'file' or 'camera'

    const webcamRef = useRef(null)
    const fileInputRef = useRef(null)

    const uploadMutation = useUploadFile()

    const handleFileUpload = async (file) => {
        if (images.length >= 3) return;
        setUploading('file');
        try {
            const result = await uploadMutation.mutateAsync({ file, category: 'consultation' });
            setImages(prev => [...prev, { url: result }]);
        } catch (error) {
            // Error is handled by the hook's onError
        } finally {
            setUploading(null);
        }
    };
    
    const onFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            handleFileUpload(file);
        }
    };

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current.getScreenshot();
        setCapturedImage(imageSrc);
    }, [webcamRef]);

    const saveCapturedPhoto = async () => {
        if (images.length >= 3 || !capturedImage) return;
        setUploading('camera');
        const file = dataURLtoFile(capturedImage, `capture-${Date.now()}.jpeg`);
        try {
            const result = await uploadMutation.mutateAsync({ file, category: 'consultation' });
            setImages(prev => [...prev, { url: result }]);
        } catch (error) {
            // Error handled by hook
        } finally {
            setUploading(null);
            setCapturedImage(null);
            setIsCameraOpen(false);
        }
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleNextClick = () => {
        onNext({ images });
    };

    const canAddMore = images.length < 3;
    const canProceed = images.length >= 2;

    return (
        <div className="container mx-auto max-w-3xl text-center py-12">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Upload Your Photos
            </h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">
                For the best analysis, please provide 2-3 clear, well-lit photos of your face.
            </p>

            <div className="mt-10 p-6 border-2 border-dashed border-gray-300 rounded-lg">
                {images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                        {images.map((image, index) => (
                            <div key={index} className="relative group aspect-square">
                                <img src={image.url} alt={`Uploaded photo ${index + 1}`} className="w-full h-full object-cover rounded-lg" />
                                <button
                                    onClick={() => removeImage(index)}
                                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <input type="file" ref={fileInputRef} onChange={onFileChange} accept="image/*" className="hidden" />
                    <Button 
                        variant="outline" 
                        onClick={() => fileInputRef.current.click()}
                        disabled={!canAddMore || uploading === 'file'}
                        className="w-full sm:w-auto"
                    >
                        {uploading === 'file' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Upload className="mr-2 h-4 w-4" />}
                        Upload Image
                    </Button>
                     <Button 
                        variant="outline" 
                        onClick={() => setIsCameraOpen(true)}
                        disabled={!canAddMore || uploading === 'camera'}
                        className="w-full sm:w-auto"
                    >
                        {uploading === 'camera' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Camera className="mr-2 h-4 w-4" />}
                        Use Camera
                    </Button>
                </div>
                {!canAddMore && <p className="text-sm text-gray-500 mt-4">You have reached the maximum number of images.</p>}
            </div>

            <div className="mt-12 flex justify-between items-center">
                <Button onClick={onBack} variant="link" className="text-gray-900 font-medium">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <Button onClick={handleNextClick} disabled={!canProceed}>
                    Next
                </Button>
            </div>

            {/* Camera Dialog */}
            <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Live Camera</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4">
                        {capturedImage ? (
                             <img src={capturedImage} alt="Captured" className="rounded-md" />
                        ) : (
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                className="w-full h-auto rounded-md"
                            />
                        )}
                    </div>
                     <DialogFooter className="mt-4 gap-2 sm:justify-center">
                        {capturedImage ? (
                            <>
                                <Button variant="outline" onClick={() => setCapturedImage(null)}>Retake</Button>
                                <Button onClick={saveCapturedPhoto} disabled={uploading === 'camera'}>
                                     {uploading === 'camera' && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                    Save Photo
                                </Button>
                            </>
                        ) : (
                            <Button onClick={capture}>Capture photo</Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ImageStep;
