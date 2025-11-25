import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, X, Image as ImageIcon, Video as VideoIcon, Camera, VideoIcon as VideoRecordIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { uploadFile, deleteFile, isImageFile, isVideoFile } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

interface UploadedMedia {
  url: string;
  type: 'image' | 'video';
}

interface FileUploadProps {
  type: 'image' | 'video';
  maxSize?: number; // in MB
  onMediaUploaded: (urls: string[]) => void;
  onMediaReordered?: (urls: string[]) => void;
  existingMedia?: string[];
  label?: string;
  description?: string;
  resetTrigger?: number; // Add this to trigger reset from parent
}

export const FileUpload: React.FC<FileUploadProps> = ({
  type,
  maxSize = 50,
  onMediaUploaded,
  onMediaReordered,
  existingMedia = [],
  label,
  description,
  resetTrigger = 0
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedMedia, setUploadedMedia] = useState<UploadedMedia[]>(
    existingMedia.map(url => ({ url, type }))
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      closeCamera();
    };
  }, []);

  // Initial load - runs only once on component mount
  useEffect(() => {
    if (existingMedia.length > 0 && uploadedMedia.length === 0) {
      setUploadedMedia(existingMedia.map(url => ({ url, type })));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync uploaded media with existingMedia prop when resetTrigger changes
  useEffect(() => {
    if (resetTrigger > 0) {
      console.log('🔄 FileUpload reset triggered:', {
        resetTrigger,
        existingMedia: existingMedia.length,
        currentUploaded: uploadedMedia.length,
        existingUrls: existingMedia
      });
      // Sync with existingMedia instead of clearing everything
      setUploadedMedia(existingMedia.map(url => ({ url, type })));
      setIsDragging(false);
      setIsUploading(false);
    }
  }, [resetTrigger]); // Removed existingMedia and type to prevent race conditions

  const validateFile = (file: File): string | null => {
    const maxSizeInBytes = maxSize * 1024 * 1024;
    
    if (type === 'image' && !isImageFile(file)) {
      return 'Please upload only image files (JPG, PNG, WEBP)';
    }
    
    if (type === 'video' && !isVideoFile(file)) {
      return 'Please upload only video files (MP4, WEBM, MOV)';
    }
    
    if (file.size > maxSizeInBytes) {
      return `File size must be less than ${maxSize}MB`;
    }
    
    return null;
  };

  const handleUpload = async (files: File[]) => {
    console.log('Starting upload for', files.length, 'files');
    setIsUploading(true);
    
    try {
      // Validate all files first
      for (const file of files) {
        const error = validateFile(file);
        if (error) {
          console.error('Validation failed:', error, file);
          toast({ title: 'Validation Error', description: error, variant: 'destructive' });
          setIsUploading(false);
          return;
        }
      }
      
      // Upload files one by one to better track errors
      const uploaded: UploadedMedia[] = [];
      for (const file of files) {
        try {
          console.log('Uploading file:', file.name, 'type:', file.type, 'size:', file.size);
          const folder = type === 'image' ? 'images' : 'videos';
          const url = await uploadFile(file, folder);
          console.log('Upload successful, URL:', url);
          uploaded.push({ url, type });
        } catch (uploadError) {
          console.error('Individual file upload failed:', file.name, uploadError);
          throw uploadError;
        }
      }
      
      const newMedia = [...uploadedMedia, ...uploaded];
      setUploadedMedia(newMedia);
      onMediaUploaded(newMedia.map(m => m.url));
      
      toast({ title: 'Success', description: `${uploaded.length} ${type === 'image' ? 'image(s)' : 'video(s)'} uploaded successfully` });
    } catch (error) {
      console.error('Upload error details:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload files';
      console.error('Error message:', errorMessage);
      toast({ 
        title: 'Upload Failed', 
        description: errorMessage,
        variant: 'destructive' 
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (url: string) => {
    try {
      // Don't delete from storage here - let the parent form handle actual deletion
      // This prevents premature deletion in duplicate/edit mode
      const newMedia = uploadedMedia.filter(m => m.url !== url);
      setUploadedMedia(newMedia);
      onMediaUploaded(newMedia.map(m => m.url));
      toast({ title: 'Success', description: 'Media removed from preview' });
    } catch (error) {
      console.error('Remove error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove media';
      toast({ 
        title: 'Remove Failed', 
        description: errorMessage, 
        variant: 'destructive' 
      });
    }
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    
    const newMedia = [...uploadedMedia];
    [newMedia[index - 1], newMedia[index]] = [newMedia[index], newMedia[index - 1]];
    
    setUploadedMedia(newMedia);
    const urls = newMedia.map(m => m.url);
    onMediaUploaded(urls);
    onMediaReordered?.(urls);
  };

  const handleMoveDown = (index: number) => {
    if (index === uploadedMedia.length - 1) return;
    
    const newMedia = [...uploadedMedia];
    [newMedia[index], newMedia[index + 1]] = [newMedia[index + 1], newMedia[index]];
    
    setUploadedMedia(newMedia);
    const urls = newMedia.map(m => m.url);
    onMediaUploaded(urls);
    onMediaReordered?.(urls);
  };

  const handleMoveToFirst = (index: number) => {
    if (index === 0) return;
    
    const newMedia = [...uploadedMedia];
    const [item] = newMedia.splice(index, 1);
    newMedia.unshift(item);
    
    setUploadedMedia(newMedia);
    const urls = newMedia.map(m => m.url);
    onMediaUploaded(urls);
    onMediaReordered?.(urls);
  };

  const openCamera = async () => {
    try {
      const constraints = type === 'image' 
        ? { video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } }
        : { video: { width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      setIsCameraOpen(true);
      
      // Wait for next tick to ensure video element is mounted
      setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          console.log('Setting video srcObject, video element exists:', !!videoRef.current);
          videoRef.current.srcObject = streamRef.current;
          videoRef.current.muted = true;
          console.log('Video srcObject set, attempting to play...');
          videoRef.current.play().catch(err => {
            console.error('Video play failed:', err);
            toast({ 
              title: 'Camera Error', 
              description: 'Failed to start camera preview',
              variant: 'destructive' 
            });
          });
        } else {
          console.error('Video ref or stream not available:', {
            hasVideoRef: !!videoRef.current,
            hasStream: !!streamRef.current
          });
        }
      }, 100);
    } catch (error) {
      console.error('Camera access error:', error);
      toast({ 
        title: 'Camera Access Denied', 
        description: error instanceof Error ? error.message : 'Please allow camera access to use this feature',
        variant: 'destructive' 
      });
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsCameraOpen(false);
    setIsRecording(false);
    setRecordingTime(0);
  };

  const captureImage = async () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
        closeCamera();
        await handleUpload([file]);
      }
    }, 'image/jpeg');
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    
    recordedChunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp8,opus'
    });
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };
    
    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const file = new File([blob], `recording-${Date.now()}.webm`, { type: 'video/webm' });
      await handleUpload([file]);
      closeCamera();
    };
    
    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setIsRecording(true);
    setRecordingTime(0);
    
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= 60) {
          stopRecording();
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleUpload(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      handleUpload(files);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Camera Modal */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-2 md:p-4">
          <div className="relative w-full max-w-4xl">
            <video 
              ref={videoRef}
              autoPlay
              playsInline
              muted={type === 'image'}
              className="w-full rounded-lg shadow-2xl"
            />
            
            <div className="absolute bottom-4 left-0 right-0 flex flex-col sm:flex-row justify-center items-center gap-3 px-4">
              {type === 'image' ? (
                <>
                  <Button 
                    onClick={captureImage} 
                    size="lg" 
                    className="rounded-full w-16 h-16 shadow-elegant bg-gold-primary hover:bg-gold-accent"
                  >
                    <Camera className="w-6 h-6" />
                  </Button>
                  <Button 
                    onClick={closeCamera} 
                    variant="destructive" 
                    size="lg"
                    className="shadow-lg"
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  {!isRecording ? (
                    <Button 
                      onClick={startRecording} 
                      size="lg" 
                      className="rounded-full w-16 h-16 shadow-elegant bg-gold-primary hover:bg-gold-accent"
                    >
                      <VideoRecordIcon className="w-6 h-6" />
                    </Button>
                  ) : (
                    <>
                      <div className="bg-red-500 text-white px-6 py-3 rounded-full font-semibold shadow-glow">
                        Recording: {recordingTime}s / 60s
                      </div>
                      <Button 
                        onClick={stopRecording} 
                        variant="destructive" 
                        size="lg"
                        className="shadow-lg"
                      >
                        Stop
                      </Button>
                    </>
                  )}
                  {!isRecording && (
                    <Button 
                      onClick={closeCamera} 
                      variant="outline" 
                      size="lg"
                      className="shadow-lg bg-background/80 backdrop-blur-sm"
                    >
                      Cancel
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-platinum/30'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          {type === 'image' ? 
            <ImageIcon className="w-12 h-12 text-gold-accent" /> : 
            <VideoIcon className="w-12 h-12 text-gold-accent" />
          }
          <div className="text-center">
            <p className="text-sm font-medium text-off-white">
              {label || `Upload ${type === 'image' ? 'Images' : 'Videos'}`}
            </p>
            <p className="text-xs text-platinum">
              {description || 'Drag and drop or click to browse'}
            </p>
            <p className="text-xs text-gold-primary mt-1">Max size: {maxSize}MB per file</p>
          </div>
          
          <div className="flex gap-2">
            <Button 
              type="button" 
              onClick={openCamera} 
              variant="outline" 
              size="sm" 
              disabled={isUploading}
            >
              <Camera className="w-4 h-4 mr-2" />
              {type === 'image' ? 'Capture' : 'Record'}
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept={type === 'image' 
                ? 'image/jpeg,image/jpg,image/png,image/webp' 
                : 'video/mp4,video/webm,video/quicktime'}
              multiple
              onChange={handleFileInput}
              className="hidden"
            />
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              <Upload className="w-4 h-4 mr-2" />
              Choose Files
            </Button>
          </div>
        </div>
      </div>

      {/* Uploaded Media Preview */}
      {uploadedMedia.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {uploadedMedia.map((media, index) => (
            <div key={index} className="relative group rounded-lg overflow-hidden border-2 border-platinum/20 hover:border-gold-primary transition-colors">
              {media.type === 'image' ? (
                <img 
                  src={media.url} 
                  alt={`Upload ${index + 1}`} 
                  className="w-full h-48 object-cover" 
                />
              ) : (
                <video 
                  src={media.url} 
                  className="w-full h-48 object-cover" 
                  controls 
                />
              )}
              
              <div className="absolute top-2 left-2 bg-black/70 text-gold-accent px-2 py-1 rounded-md text-xs font-semibold">
                Position #{index + 1}
              </div>
              
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                <div className="flex gap-2">
                  {index > 0 && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleMoveToFirst(index)}
                      className="h-8 px-3 bg-gold-primary hover:bg-gold-accent text-black"
                      title="Move to first position"
                    >
                      ⭐ First
                    </Button>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="h-8 px-3 bg-off-white hover:bg-platinum text-black disabled:opacity-30"
                    title="Move up"
                  >
                    ↑ Up
                  </Button>
                  
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === uploadedMedia.length - 1}
                    className="h-8 px-3 bg-off-white hover:bg-platinum text-black disabled:opacity-30"
                    title="Move down"
                  >
                    ↓ Down
                  </Button>
                </div>
                
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(media.url)}
                  className="h-8 px-3"
                >
                  🗑️ Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isUploading && (
        <div className="text-center text-sm text-gold-accent animate-pulse">
          Uploading...
        </div>
      )}
    </div>
  );
};