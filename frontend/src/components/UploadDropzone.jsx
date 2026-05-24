import { useState, useCallback } from 'react';
import { useSpendContext } from '../context/SpendContext';

export default function UploadDropzone() {
  const { processDocument, isLoading, error } = useSpendContext();
  const [isDragActive, setIsDragActive] = useState(false);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const handleFile = useCallback((file) => {
    if (file && file.name.endsWith('.csv')) {
      processDocument(file);
    }
  }, [processDocument]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [handleFile]);

  const onChange = useCallback((e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  return (
    <div className="animate-fade-in-up">
      {/* Hero section */}
      <div className="mb-stack-lg">
        <h1 className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-primary mb-4">
          Upload Your Data
        </h1>
        <p className="font-body text-[18px] leading-[1.6] font-light text-on-surface-variant max-w-xl">
          Drop your bank statement CSV to unlock AI-powered spending insights, anomaly detection, and 30-day forecasts.
        </p>
      </div>

      {/* Upload Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-grid-gap bg-primary/20 border border-primary/20">
        {/* Dropzone */}
        <div className="lg:col-span-2 bg-surface-container-lowest p-stack-lg relative">
          <div
            className={`relative border-2 border-dashed rounded transition-all duration-300 ease-out p-12 text-center min-h-[320px] flex flex-col items-center justify-center
              ${isDragActive
                ? 'border-primary bg-primary-fixed/30 scale-[1.01]'
                : 'border-outline-variant hover:border-primary hover:bg-surface-container-low'}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <input
              type="file"
              accept=".csv"
              onChange={onChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isLoading}
            />

            {isLoading ? (
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin-slow"></div>
                <p className="font-headline text-[24px] leading-[1.3] font-medium text-primary">
                  ML Engine Processing…
                </p>
                <p className="font-body text-[16px] leading-[1.5] font-light text-on-surface-variant">
                  Classifying, finding anomalies, and forecasting…
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none">
                <div className={`p-4 rounded-full transition-colors ${isDragActive ? 'bg-primary-fixed text-primary' : 'bg-surface-variant text-on-surface-variant'}`}>
                  <span className="material-symbols-outlined text-[48px]">cloud_upload</span>
                </div>
                <h3 className="font-headline text-[32px] leading-[1.2] text-on-surface tracking-tight">
                  Drop your Bank Statement
                </h3>
                <p className="font-body text-[16px] leading-[1.5] font-light text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">description</span>
                  Only .csv files supported
                </p>
                <div className="mt-4 bg-surface-container-high px-4 py-2 rounded-full">
                  <span className="font-body text-[13px] tracking-[0.05em] font-medium text-outline">
                    Required columns: date, description, amount, category
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-6 p-4 rounded border border-error/30 bg-error-container text-on-error-container flex items-start gap-3">
              <span className="material-symbols-outlined text-error shrink-0 mt-0.5">error</span>
              <p className="font-body text-[16px] leading-[1.5] font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Info sidebar */}
        <div className="bg-surface-container-low p-padding-container flex flex-col">
          <div className="border-b border-primary/20 pb-stack-md mb-stack-md">
            <h3 className="font-headline text-[24px] leading-[1.3] font-medium text-primary mb-2">ML Pipeline</h3>
            <p className="font-body text-[16px] leading-[1.5] font-light text-on-surface-variant">
              Your data flows through 5 stages of analysis.
            </p>
          </div>

          <div className="flex flex-col gap-stack-md">
            {[
              { icon: 'upload_file', title: 'CSV Parsing', desc: 'Validates and normalizes your data' },
              { icon: 'category', title: 'TF-IDF Categorization', desc: 'Auto-classifies each transaction' },
              { icon: 'shield', title: 'Isolation Forest', desc: 'Detects anomalous spending' },
              { icon: 'hub', title: 'K-Means Clustering', desc: 'Groups spending behaviours' },
              { icon: 'trending_up', title: 'Exponential Smoothing', desc: '30-day spend forecast' },
            ].map((step, i) => (
              <div key={i} className="flex gap-4 relative animate-fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="w-8 h-8 rounded-full bg-surface-container-lowest border border-primary/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[16px] text-primary">{step.icon}</span>
                </div>
                <div>
                  <p className="font-body text-[16px] leading-[1.5] text-on-surface font-medium">{step.title}</p>
                  <p className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-outline mt-1">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
