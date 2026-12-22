import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, X, Star } from 'lucide-react';
import './PhotoUploader.css';

export const MAX_PHOTOS = 10;
const MAX_SIZE_MB = 5;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

interface PhotoUploaderProps {
  photos: File[];
  onChange: (photos: File[]) => void;
  disabled?: boolean;
}

// Lets the user pick up to 10 photos, shows previews, and rejects wrong types or oversized files.
const PhotoUploader: React.FC<PhotoUploaderProps> = ({ photos, onChange, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  // Object URLs for previews; revoked when photos change or the component unmounts
  useEffect(() => {
    const urls = photos.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [photos]);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    const problems: string[] = [];
    const valid = incoming.filter((f) => {
      if (!ACCEPTED.includes(f.type)) {
        problems.push(`${f.name}: only JPG, PNG or WEBP`);
        return false;
      }
      if (f.size > MAX_SIZE_MB * 1024 * 1024) {
        problems.push(`${f.name}: larger than ${MAX_SIZE_MB} MB`);
        return false;
      }
      return true;
    });

    const room = MAX_PHOTOS - photos.length;
    if (valid.length > room) problems.push(`Only ${MAX_PHOTOS} photos allowed. Extra photos were skipped.`);
    setError(problems.join(' · '));
    if (valid.length && room > 0) onChange([...photos, ...valid.slice(0, room)]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeAt = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
    setError('');
  };

  const makeCover = (index: number) => {
    if (index === 0) return;
    const next = [...photos];
    const [picked] = next.splice(index, 1);
    onChange([picked, ...next]);
  };

  const full = photos.length >= MAX_PHOTOS;

  return (
    <div className="photo-uploader">
      <div
        className={`photo-dropzone ${dragging ? 'dragging' : ''} ${full || disabled ? 'disabled' : ''}`}
        onClick={() => !full && !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!full && !disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!full && !disabled) addFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !full && !disabled) inputRef.current?.click();
        }}
      >
        <ImagePlus size={34} />
        <strong>{full ? 'Maximum photos added' : 'Click or drag photos here'}</strong>
        <span>
          JPG, PNG or WEBP · up to {MAX_SIZE_MB} MB each · {photos.length}/{MAX_PHOTOS} added
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
          disabled={disabled}
        />
      </div>

      {error && <p className="photo-error">{error}</p>}

      {photos.length > 0 && (
        <ul className="photo-grid">
          {photos.map((file, i) => (
            <li key={`${file.name}-${file.lastModified}-${i}`} className={i === 0 ? 'cover' : ''}>
              {previews[i] && <img src={previews[i]} alt={file.name} />}
              {i === 0 ? (
                <span className="photo-badge">
                  <Star size={11} /> Cover
                </span>
              ) : (
                <button type="button" className="photo-make-cover" onClick={() => makeCover(i)} disabled={disabled}>
                  Set as cover
                </button>
              )}
              <button
                type="button"
                className="photo-remove"
                onClick={() => removeAt(i)}
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PhotoUploader;
