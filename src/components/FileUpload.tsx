import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Upload, File, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Resource } from "@/types/studyPlan";

interface FileUploadProps {
  subjectId: string;
  onFileUploaded: (resource: Resource) => void;
}

const FileUpload = ({ subjectId, onFileUploaded }: FileUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setIsUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${subjectId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('subject-resources')
        .upload(fileName, file);

      if (error) {
        throw error;
      }

      const { data: publicUrl } = supabase.storage
        .from('subject-resources')
        .getPublicUrl(data.path);

      const resource: Resource = {
        id: Date.now().toString(),
        title: file.name,
        url: publicUrl.publicUrl,
        type: 'document',
      };

      onFileUploaded(resource);
      toast.success("File uploaded successfully!");
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload file");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        className="hidden"
        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="gap-1"
      >
        {isUploading ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="h-3 w-3" />
            Upload File
          </>
        )}
      </Button>
    </div>
  );
};

export default FileUpload;
