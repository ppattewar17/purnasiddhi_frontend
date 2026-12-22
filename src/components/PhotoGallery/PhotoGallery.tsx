import React, { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Download, X, ImageOff, Images } from 'lucide-react';
import { plotServicesService } from '../../services/plotServicesService';
import { useAuth } from '../../contexts/AuthContext';
import './PhotoGallery.css';

interface GalleryPhoto {
  filename: string;
  originalName: string;
  mimetype: string;
  size?: number;
}

interface PhotoGalleryProps {
  caseId: string;
  photos: GalleryPhoto[];
  title?: string;
}

// Loads each photo through the authenticated document endpoint (not the public /uploads folder),
// shows a thumbnail grid and opens a full-size viewer with keyboard navigation.
const PhotoGallery: React.FC<PhotoGalleryProps> = ({ caseId, photos, title = 'Photos' }) => {
  const { token } = useAuth();
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!token || photos.length === 0) return;
    let cancelled = false;
    const created: string[] = [];
    setUrls({});

    photos.forEach(async (photo) => {
      try {
        const blob = await plotServicesService.getDocument(caseId, photo.filename, token);
        const url = URL.createObjectURL(blob);
        created.push(url);
        if (!cancelled) setUrls((prev) => ({ ...prev, [photo.filename]: url }));
      } catch {
        if (!cancelled) setUrls((prev) => ({ ...prev, [photo.filename]: null }));
      }
    });

    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [caseId, photos, token]);

  const step = useCallback(
    (delta: number) => setActive((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length]
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, step]);

  if (photos.length === 0) return null;

  const download = (photo: GalleryPhoto) => {
    const url = urls[photo.filename];
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = photo.originalName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const current = active !== null ? photos[active] : null;

  return (
    <div className="photo-gallery">
      <h3 className="photo-gallery-title">
        <Images size={20} /> {title} <span>{photos.length}</span>
      </h3>

      <div className="photo-gallery-grid">
        {photos.map((photo, i) => {
          const url = urls[photo.filename];
          return (
            <button
              key={photo.filename}
              type="button"
              className={`photo-gallery-thumb ${i === 0 ? 'cover' : ''}`}
              onClick={() => url && setActive(i)}
              disabled={!url}
              title={photo.originalName}
            >
              {url ? (
                <img src={url} alt={photo.originalName} />
              ) : url === null ? (
                <span className="photo-gallery-missing">
                  <ImageOff size={22} /> Not available
                </span>
              ) : (
                <span className="photo-gallery-loading" />
              )}
              {i === 0 && <em>Cover</em>}
            </button>
          );
        })}
      </div>

      {current && active !== null && (
        <div className="photo-lightbox" onClick={() => setActive(null)} role="dialog" aria-modal="true">
          <div className="photo-lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <span>
              {active + 1} / {photos.length} · {current.originalName}
            </span>
            <div>
              <button type="button" onClick={() => download(current)} aria-label="Download photo">
                <Download size={18} />
              </button>
              <button type="button" onClick={() => setActive(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
          </div>

          {photos.length > 1 && (
            <button
              type="button"
              className="photo-lightbox-nav prev"
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              aria-label="Previous photo"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {urls[current.filename] && (
            <img
              className="photo-lightbox-img"
              src={urls[current.filename] as string}
              alt={current.originalName}
              onClick={(e) => e.stopPropagation()}
            />
          )}

          {photos.length > 1 && (
            <button
              type="button"
              className="photo-lightbox-nav next"
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              aria-label="Next photo"
            >
              <ChevronRight size={28} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;
