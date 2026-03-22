import React, { useCallback, useState } from 'react';
import { UploadCloud, FileType, CheckCircle, X, Loader2 } from 'lucide-react';
import { cn, formatBytes } from '@/lib/utils';
import { useExtractPdfText } from '@workspace/api-client-react';

interface DocumentUploadProps {
  onTextExtracted: (text: string) => void;
  className?: string;
}

export function DocumentUpload({ onTextExtracted, className }: DocumentUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  
  const extractMutation = useExtractPdfText();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const processFile = (selectedFile: File) => {
    if (selectedFile.type !== "application/pdf") {
      alert("Please upload a PDF file.");
      return;
    }
    
    setFile(selectedFile);
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      const result = e.target?.result as string;
      // Extract just the base64 part, removing "data:application/pdf;base64,"
      const base64Match = result.match(/base64,(.*)$/);
      if (base64Match && base64Match[1]) {
        try {
          const res = await extractMutation.mutateAsync({
            data: { fileBase64: base64Match[1] }
          });
          onTextExtracted(res.text);
        } catch (error) {
          console.error("Failed to extract PDF", error);
          alert("Failed to extract text from PDF. It might be scanned or protected.");
          setFile(null);
        }
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    onTextExtracted('');
  };

  return (
    <div
      className={cn(
        "relative group flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed transition-all duration-300 overflow-hidden cursor-pointer",
        isDragging ? "border-primary bg-primary/5" : "border-white/20 bg-white/5 hover:border-primary/50 hover:bg-white/10",
        file ? "border-emerald-500/50 bg-emerald-500/5 cursor-default" : "",
        className
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => !file && document.getElementById('cv-upload')?.click()}
    >
      <input
        id="cv-upload"
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleChange}
        disabled={extractMutation.isPending || !!file}
      />

      {extractMutation.isPending ? (
        <div className="flex flex-col items-center text-primary">
          <Loader2 className="w-10 h-10 animate-spin mb-3" />
          <p className="text-sm font-medium">Extracting text...</p>
        </div>
      ) : file ? (
        <div className="flex flex-col items-center text-center px-4 w-full">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-3">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
          </div>
          <p className="text-sm font-semibold text-foreground truncate max-w-[200px]">{file.name}</p>
          <p className="text-xs text-muted-foreground mt-1">{formatBytes(file.size)}</p>
          <button 
            onClick={removeFile}
            className="mt-4 text-xs text-muted-foreground hover:text-destructive flex items-center transition-colors px-3 py-1 rounded-full hover:bg-destructive/10"
          >
            <X className="w-3 h-3 mr-1" /> Remove
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center px-6">
          <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/10 group-hover:border-primary/30 transition-all duration-300">
            <UploadCloud className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            <span className="text-primary">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-muted-foreground">PDF (max 5MB)</p>
        </div>
      )}
    </div>
  );
}
