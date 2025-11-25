import { supabase } from '@/integrations/supabase/client';

export interface UploadProgress {
  fileName: string;
  progress: number;
  url?: string;
  error?: string;
}

const BUCKET_NAME = 'product-media';

const getFileExtensionFromMimeType = (mimeType: string, fileName: string): string => {
  const mimeToExtMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/heic': 'heic',
    'image/heif': 'heic',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
    'video/mov': 'mov',
  };

  const extFromMime = mimeToExtMap[mimeType.toLowerCase()];
  if (extFromMime) {
    return extFromMime;
  }

  const fileExt = fileName.split('.').pop()?.toLowerCase() || 'jpg';
  return fileExt;
};

export const uploadFile = async (
  file: File,
  folder: 'images' | 'videos' = 'images',
  onProgress?: (progress: number) => void
): Promise<string> => {
  console.log('uploadFile called with:', { fileName: file.name, fileType: file.type, fileSize: file.size, folder });
  
  if (!supabase) {
    console.error('Supabase client not initialized');
    throw new Error('Backend not available');
  }

  // Check authentication
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('You must be logged in to upload files');
  }
  
  try {
    const fileExt = getFileExtensionFromMimeType(file.type, file.name);
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    console.log('Generated file name:', fileName);
    console.log('Uploading to bucket:', BUCKET_NAME);

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Supabase storage upload error:', error);
      throw error;
    }

    console.log('Upload successful, data:', data);

    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    console.log('Public URL generated:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Upload error details:', {
      error,
      errorMessage: error instanceof Error ? error.message : 'Unknown',
      errorName: error instanceof Error ? error.name : 'Unknown',
      fileName: file.name
    });
    throw new Error(`Failed to upload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const uploadMultipleFiles = async (
  files: File[],
  folder: 'images' | 'videos' = 'images',
  onProgress?: (progress: UploadProgress[]) => void
): Promise<string[]> => {
  const progressMap = new Map<string, UploadProgress>();

  files.forEach(file => {
    progressMap.set(file.name, {
      fileName: file.name,
      progress: 0,
    });
  });

  const uploadPromises = files.map(async (file) => {
    try {
      const url = await uploadFile(file, folder, (progress) => {
        const current = progressMap.get(file.name);
        if (current) {
          current.progress = progress;
          onProgress?.(Array.from(progressMap.values()));
        }
      });

      const current = progressMap.get(file.name);
      if (current) {
        current.progress = 100;
        current.url = url;
        onProgress?.(Array.from(progressMap.values()));
      }

      return url;
    } catch (error) {
      const current = progressMap.get(file.name);
      if (current) {
        current.error = error instanceof Error ? error.message : 'Upload failed';
        onProgress?.(Array.from(progressMap.values()));
      }
      throw error;
    }
  });

  return Promise.all(uploadPromises);
};

export const deleteFile = async (fileUrl: string): Promise<void> => {
  if (!supabase) throw new Error('Backend not available');
  
  // Check authentication
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('You must be logged in to delete files');
  }
  
  try {
    console.log('Attempting to delete file:', fileUrl);
    
    // Check if it's a relative path (public folder) - these can't be deleted via storage API
    if (fileUrl.startsWith('/') || !fileUrl.includes('http')) {
      throw new Error('Cannot delete files from public folder. Only uploaded storage files can be deleted.');
    }
    
    const url = new URL(fileUrl);
    const pathParts = url.pathname.split(`/storage/v1/object/public/${BUCKET_NAME}/`);

    if (pathParts.length < 2) {
      throw new Error('Invalid storage URL - file may be in public folder');
    }

    const filePath = pathParts[1];

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) throw error;
  } catch (error) {
    console.error('Delete error:', error);
    throw new Error(`Failed to delete file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const getPublicUrl = (filePath: string): string => {
  if (!supabase) throw new Error('Backend not available');
  
  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return data.publicUrl;
};

const isHeicFile = (file: File): boolean => {
  const isHeicMime = file.type.toLowerCase().includes('heic') || file.type.toLowerCase().includes('heif');
  const isHeicName = file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif');
  return isHeicMime || isHeicName;
};

export const processImageFile = async (file: File): Promise<File> => {
  if (isHeicFile(file)) {
    throw new Error(
      `HEIC format is not supported by web browsers. Please convert "${file.name}" to JPEG or PNG format before uploading. ` +
      `On iPhone: Go to Settings > Camera > Formats and select "Most Compatible" to save photos as JPEG instead of HEIC.`
    );
  }
  return file;
};

export const isVideoFile = (file: File): boolean => {
  return file.type.startsWith('video/') ||
         file.name.toLowerCase().endsWith('.mov') ||
         file.name.toLowerCase().endsWith('.mp4');
};

export const isImageFile = (file: File): boolean => {
  return file.type.startsWith('image/') ||
         file.name.toLowerCase().endsWith('.jpg') ||
         file.name.toLowerCase().endsWith('.jpeg') ||
         file.name.toLowerCase().endsWith('.png') ||
         file.name.toLowerCase().endsWith('.webp') ||
         file.name.toLowerCase().endsWith('.heic');
};
