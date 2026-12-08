import React, { useRef, useState } from 'react';
import { UploadCloud, Trash2, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const resizeImageToDataUrl = (file, maxWidth = 1100, quality = 0.82) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const ratio = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ImageUploadField = ({
  value,
  onChange,
  label,
  variant = 'card', // 'card' | 'avatar'
  maxWidth = 1100,
}) => {
  const { t } = useLanguage();
  const inputRef = useRef(null);
  const [processing, setProcessing] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    try {
      const optimized = await resizeImageToDataUrl(file, variant === 'avatar' ? 420 : maxWidth, 0.84);
      onChange(optimized);
    } catch {
      // Fallback to raw reader
      const reader = new FileReader();
      reader.onload = () => onChange(reader.result);
      reader.readAsDataURL(file);
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  };

  if (variant === 'avatar') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
        <div
          className="feed-avatar-card"
          style={{ width: '92px', height: '92px', borderWidth: '3px', cursor: 'pointer' }}
          onClick={() => inputRef.current?.click()}
        >
          {value ? (
            <img src={value} alt="Avatar" className="feed-avatar-img" />
          ) : (
            <div className="feed-avatar-initials" style={{ fontSize: '1.8rem' }}>
              <ImageIcon size={30} />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {label && <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{label}</div>}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => inputRef.current?.click()}
              disabled={processing}
            >
              <UploadCloud size={15} />
              <span>{processing ? '...' : value ? t('changePhoto') : t('uploadPhoto')}</span>
            </button>
            {value && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onChange('')}
              >
                <Trash2 size={14} />
                <span>{t('removePhoto')}</span>
              </button>
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    );
  }

  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <div
        style={{
          border: '2px dashed var(--border-color)',
          borderRadius: '16px',
          padding: '0.85rem',
          background: 'var(--bg-surface-soft)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        {value && (
          <div className="card-image-box" style={{ maxHeight: '210px', aspectRatio: '16 / 9' }}>
            <img src={value} alt="Uploaded preview" />
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {t('uploadImageHint')}
          </span>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => inputRef.current?.click()}
              disabled={processing}
            >
              <UploadCloud size={15} />
              <span>{processing ? '...' : value ? t('changePhoto') : t('uploadPhoto')}</span>
            </button>
            {value && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => onChange('')}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default ImageUploadField;
