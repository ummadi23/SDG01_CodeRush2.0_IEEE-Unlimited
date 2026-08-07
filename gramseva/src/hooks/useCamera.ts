/**
 * useCamera Hook
 * Handles camera capture with EXIF location extraction
 */

import { useState, useRef, useCallback } from 'react';
import exifr from 'exifr';

export interface CameraPhoto {
  file: File;
  preview: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    altitude?: number;
    timestamp?: string;
  };
  exif?: {
    make?: string;
    model?: string;
    dateTime?: string;
    orientation?: number;
  };
  size: number;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface UseCameraReturn {
  photo: CameraPhoto | null;
  isCapturing: boolean;
  error: string | null;
  capturePhoto: () => Promise<void>;
  uploadPhoto: (file: File) => Promise<void>;
  clearPhoto: () => void;
  isProcessing: boolean;
}

export function useCamera(): UseCameraReturn {
  const [photo, setPhoto] = useState<CameraPhoto | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Extract EXIF data including GPS coordinates
  const extractExifData = useCallback(async (file: File): Promise<Partial<CameraPhoto>> => {
    try {
      const exifData = await exifr.parse(file, {
        gps: true,
        exif: true,
        iptc: false,
        icc: false,
      });

      const result: Partial<CameraPhoto> = {};

      // Extract GPS coordinates
      if (exifData?.latitude && exifData?.longitude) {
        result.location = {
          latitude: exifData.latitude,
          longitude: exifData.longitude,
          altitude: exifData.GPSAltitude,
          timestamp: exifData.GPSDateStamp || exifData.DateTimeOriginal,
        };
      }

      // Extract camera info
      if (exifData) {
        result.exif = {
          make: exifData.Make,
          model: exifData.Model,
          dateTime: exifData.DateTimeOriginal || exifData.DateTime,
          orientation: exifData.Orientation,
        };
      }

      return result;
    } catch (err) {
      console.warn('EXIF extraction failed:', err);
      return {};
    }
  }, []);

  // Get image dimensions
  const getImageDimensions = useCallback((file: File): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => {
        resolve({ width: 0, height: 0 });
        URL.revokeObjectURL(img.src);
      };
      img.src = URL.createObjectURL(file);
    });
  }, []);

  // Process uploaded/captured photo
  const processPhoto = useCallback(async (file: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please upload a valid image file');
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        throw new Error('Image size must be less than 10MB');
      }

      // Create preview URL
      const preview = URL.createObjectURL(file);

      // Extract EXIF data in parallel with dimensions
      const [exifData, dimensions] = await Promise.all([
        extractExifData(file),
        getImageDimensions(file),
      ]);

      const photoData: CameraPhoto = {
        file,
        preview,
        size: file.size,
        dimensions,
        ...exifData,
      };

      setPhoto(photoData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image');
      console.error('Photo processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [extractExifData, getImageDimensions]);

  // Capture photo from camera
  const capturePhoto = useCallback(async () => {
    setIsCapturing(true);
    setError(null);

    try {
      // Create hidden file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment'; // Use back camera on mobile

      input.onchange = async (e) => {
        const target = e.target as HTMLInputElement;
        const file = target.files?.[0];
        if (file) {
          await processPhoto(file);
        }
        setIsCapturing(false);
      };

      input.oncancel = () => {
        setIsCapturing(false);
      };

      input.click();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to capture photo');
      setIsCapturing(false);
    }
  }, [processPhoto]);

  // Upload existing photo
  const uploadPhoto = useCallback(async (file: File) => {
    await processPhoto(file);
  }, [processPhoto]);

  // Clear current photo
  const clearPhoto = useCallback(() => {
    if (photo?.preview) {
      URL.revokeObjectURL(photo.preview);
    }
    setPhoto(null);
    setError(null);
  }, [photo]);

  return {
    photo,
    isCapturing,
    isProcessing,
    error,
    capturePhoto,
    uploadPhoto,
    clearPhoto,
  };
}
