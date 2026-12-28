import { useRef, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';

const MAX_FILE_SIZE_MB = 50;

export function PdfUploadZone({ onUploadFiles, inputRef: externalRef }) {
  const internalRef = useRef(null);
  const fileInputRef = externalRef || internalRef;
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const processFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const validPdfs = [];
    const errors = [];

    for (const file of files) {
      const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf');
      const sizeMB = file.size / (1024 * 1024);

      if (!isPdf) {
        errors.push(`"${file.name}" is not a PDF file.`);
        continue;
      }
      if (sizeMB > MAX_FILE_SIZE_MB) {
        errors.push(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
        continue;
      }
      validPdfs.push(file);
    }

    if (errors.length > 0) {
      setErrorMsg(errors[0]);
      window.setTimeout(() => setErrorMsg(''), 4500);
    } else {
      setErrorMsg('');
    }

    if (validPdfs.length > 0) {
      onUploadFiles(validPdfs);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    processFiles(event.dataTransfer.files);
  };

  const handleFileChange = (event) => {
    processFiles(event.target.files);
    // Reset value so the same file can be uploaded again if removed
    event.target.value = '';
  };

  return (
    <div className="upload-zone-wrapper">
      <div
        id="pdf-upload-dropzone"
        role="button"
        tabIndex={0}
        aria-label="Upload PDF engineering documents"
        className={`upload-dropzone ${isDragging ? 'is-dragging' : ''}`}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          id="pdf-file-input"
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="sr-only"
          onChange={handleFileChange}
        />
        <div className="upload-dropzone-icon">
          <Upload size={16} strokeWidth={2} />
        </div>
        <div className="upload-dropzone-copy">
          <span className="upload-dropzone-title">
            {isDragging ? 'Drop PDF files here' : 'Upload Engineering PDF'}
          </span>
          <span className="upload-dropzone-sub">
            Drag &amp; drop or click · PDF up to {MAX_FILE_SIZE_MB} MB
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="upload-error" role="alert">
          <AlertCircle size={13} />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
