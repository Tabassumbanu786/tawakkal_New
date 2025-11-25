import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Search, Trash2, ImageIcon } from "lucide-react";

interface StorageFile {
  name: string;
  size: number;
  created_at: string;
  updated_at: string;
  url: string;
}

export default function AdminStorageBrowser() {
  const { toast } = useToast();
  const [files, setFiles] = useState<StorageFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState(0);

  const handleBrowse = async () => {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Error",
          description: "You must be logged in",
          variant: "destructive",
        });
        return;
      }

      const response = await supabase.functions.invoke('browse-storage', {
        body: { search: searchTerm }
      });

      if (response.error) throw response.error;

      setFiles(response.data.files);
      setSelectedFiles(new Set());
      
      toast({
        title: "Storage browsed",
        description: `Found ${response.data.count} files (${formatBytes(response.data.totalSize)})`,
      });
    } catch (error: any) {
      console.error('Browse error:', error);
      toast({
        title: "Error browsing storage",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setShowDeleteDialog(false);
    setIsDeleting(true);
    setDeleteProgress(0);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Error",
          description: "You must be logged in",
          variant: "destructive",
        });
        return;
      }

      const filesToDelete = Array.from(selectedFiles);
      const BATCH_SIZE = 500;
      let deletedCount = 0;

      for (let i = 0; i < filesToDelete.length; i += BATCH_SIZE) {
        const batch = filesToDelete.slice(i, i + BATCH_SIZE);
        
        const response = await supabase.functions.invoke('delete-storage-files', {
          body: { fileNames: batch }
        });

        if (response.error) throw response.error;

        deletedCount += response.data.deleted;
        setDeleteProgress(Math.round((deletedCount / filesToDelete.length) * 100));
      }

      toast({
        title: "Files deleted",
        description: `Successfully deleted ${deletedCount} files from storage`,
      });

      // Refresh the list
      await handleBrowse();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: "Error deleting files",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteProgress(0);
    }
  };

  const toggleFileSelection = (fileName: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(fileName)) {
      newSelected.delete(fileName);
    } else {
      newSelected.add(fileName);
    }
    setSelectedFiles(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedFiles.size === files.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(files.map(f => f.name)));
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const selectedSize = files
    .filter(f => selectedFiles.has(f.name))
    .reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Storage Browser</CardTitle>
          <CardDescription>
            Browse and manage files directly in storage bucket
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search files by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleBrowse()}
            />
            <Button onClick={handleBrowse} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Browse
            </Button>
          </div>

          {files.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Checkbox
                    checked={selectedFiles.size === files.length}
                    onCheckedChange={toggleSelectAll}
                  />
                  <span className="text-sm text-muted-foreground">
                    {selectedFiles.size} of {files.length} selected
                    {selectedFiles.size > 0 && ` (${formatBytes(selectedSize)})`}
                  </span>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={selectedFiles.size === 0 || isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Delete Selected
                </Button>
              </div>

              {isDeleting && (
                <div className="space-y-2">
                  <Progress value={deleteProgress} />
                  <p className="text-sm text-muted-foreground text-center">
                    Deleting files... {deleteProgress}%
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 max-h-[600px] overflow-y-auto">
                {files.map((file) => (
                  <Card
                    key={file.name}
                    className={`cursor-pointer transition-all ${
                      selectedFiles.has(file.name) ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => toggleFileSelection(file.name)}
                  >
                    <CardContent className="p-2 space-y-2">
                      <div className="aspect-square relative rounded overflow-hidden bg-muted">
                        {file.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                          <img
                            src={file.url}
                            alt={file.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="h-12 w-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute top-1 right-1">
                          <Checkbox
                            checked={selectedFiles.has(file.name)}
                            onClick={(e) => e.stopPropagation()}
                            onCheckedChange={() => toggleFileSelection(file.name)}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium truncate" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(file.size)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(file.created_at)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedFiles.size} files?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected files from storage. This action cannot be undone.
              <br /><br />
              <strong>Total size:</strong> {formatBytes(selectedSize)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Files
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
