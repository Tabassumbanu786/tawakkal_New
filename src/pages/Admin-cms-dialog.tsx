// CMS Dialog Component - Insert this before the Edit Product Dialog in Admin.tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, X } from 'lucide-react';

interface CMSDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  formData: {
    title: string;
    meta_title: string;
    meta_description: string;
    content: string;
  };
  setFormData: (data: any) => void;
  isUploading: boolean;
}

export const CMSDialog = ({ isOpen, onClose, onSave, formData, setFormData, isUploading }: CMSDialogProps) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-2xl">Edit CMS Page</DialogTitle>
      </DialogHeader>
      <div className="grid grid-cols-1 gap-6 py-4">
        <div>
          <Label htmlFor="cms-title" className="text-base">Page Title *</Label>
          <Input
            id="cms-title"
            placeholder="e.g., Privacy Policy"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="cms-meta-title" className="text-base">Meta Title (SEO)</Label>
          <Input
            id="cms-meta-title"
            placeholder="e.g., Privacy Policy - Tawakkal Watches"
            value={formData.meta_title}
            onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Recommended: 50-60 characters</p>
        </div>

        <div>
          <Label htmlFor="cms-meta-description" className="text-base">Meta Description (SEO)</Label>
          <Textarea
            id="cms-meta-description"
            placeholder="Brief description for search engines..."
            rows={2}
            value={formData.meta_description}
            onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Recommended: 150-160 characters</p>
        </div>

        <div>
          <Label htmlFor="cms-content" className="text-base">Page Content *</Label>
          <Textarea
            id="cms-content"
            placeholder="Enter page content in plain text format..."
            rows={20}
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="mt-2 font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Format tips: Use double line breaks for sections. Number sections as "1.", "2.", etc.
          </p>
        </div>

        <div className="flex justify-end space-x-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={isUploading}
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);
