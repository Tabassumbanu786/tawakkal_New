import { useState } from 'react';
import { useContactMessages } from '@/hooks/useContactMessages';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Download, Eye, Archive, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

const AdminContactMessages = () => {
  const { messages, isLoading, updateStatus, updateNotes, archiveMessage } = useContactMessages();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const filteredMessages = messages.filter((msg) => {
    const matchesSearch =
      msg.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || msg.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const exportToCSV = () => {
    const headers = ['Date', 'Name', 'Email', 'Phone', 'Subject', 'Status', 'Message'];
    const rows = filteredMessages.map((msg) => [
      format(new Date(msg.created_at), 'yyyy-MM-dd HH:mm'),
      msg.full_name,
      msg.email,
      msg.phone,
      msg.subject,
      msg.status,
      msg.message.replace(/"/g, '""'),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contact-messages-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  const handleViewMessage = (message: any) => {
    setSelectedMessage(message);
    setAdminNotes(message.admin_notes || '');
    setIsViewDialogOpen(true);
    
    if (message.status === 'new') {
      updateStatus.mutate({ id: message.id, status: 'read' });
    }
  };

  const handleSaveNotes = () => {
    if (selectedMessage) {
      updateNotes.mutate(
        { id: selectedMessage.id, notes: adminNotes },
        {
          onSuccess: () => {
            setIsViewDialogOpen(false);
          },
        }
      );
    }
  };

  const downloadAttachment = async (attachmentUrl: string, attachmentName: string) => {
    const { data, error } = await supabase.storage
      .from('contact-attachments')
      .download(attachmentUrl);

    if (error) {
      console.error('Error downloading attachment:', error);
      return;
    }

    const url = window.URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = attachmentName;
    a.click();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-charcoal flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif text-cream mb-2">Contact Messages</h1>
            <p className="text-cream/60">Manage customer inquiries and messages</p>
          </div>
          <Button
            onClick={exportToCSV}
            className="bg-gold text-charcoal hover:bg-gold/90"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cream/40 w-5 h-5" />
            <Input
              placeholder="Search by name, email, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-charcoal-secondary border-gold/30 text-cream"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="bg-charcoal-secondary border-gold/30 text-cream">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Messages</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="read">Read</SelectItem>
              <SelectItem value="responded">Responded</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Messages Table */}
        <div className="bg-charcoal-secondary rounded-lg border border-gold/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-charcoal border-b border-gold/20">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cream">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cream">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cream">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cream">Subject</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cream">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cream">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/10">
                {filteredMessages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-cream/60">
                      No messages found
                    </td>
                  </tr>
                ) : (
                  filteredMessages.map((message) => (
                    <tr key={message.id} className="hover:bg-charcoal/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-cream/80">
                        {format(new Date(message.created_at), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm text-cream">
                        <div className="flex items-center gap-2">
                          {message.full_name}
                          {message.status === 'new' && (
                            <span className="w-2 h-2 bg-gold rounded-full"></span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-cream/80">{message.email}</td>
                      <td className="px-4 py-3 text-sm text-cream">
                        <div className="flex items-center gap-2">
                          {message.subject}
                          {message.attachment_url && (
                            <FileText className="w-4 h-4 text-gold" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            message.status === 'new'
                              ? 'default'
                              : message.status === 'read'
                              ? 'secondary'
                              : 'outline'
                          }
                          className={
                            message.status === 'new'
                              ? 'bg-gold text-charcoal'
                              : message.status === 'read'
                              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                              : 'bg-green-500/20 text-green-400 border-green-500/30'
                          }
                        >
                          {message.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewMessage(message)}
                            className="border-gold/30 text-cream hover:bg-gold/10"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => archiveMessage.mutate(message.id)}
                            className="border-gold/30 text-cream hover:bg-gold/10"
                          >
                            <Archive className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Message Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-charcoal border-gold/30 text-cream max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">Message Details</DialogTitle>
          </DialogHeader>
          
          {selectedMessage && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-cream/60 mb-1">Name</p>
                  <p className="text-cream">{selectedMessage.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-cream/60 mb-1">Email</p>
                  <p className="text-cream">{selectedMessage.email}</p>
                </div>
                <div>
                  <p className="text-sm text-cream/60 mb-1">Phone</p>
                  <p className="text-cream">{selectedMessage.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-cream/60 mb-1">Date</p>
                  <p className="text-cream">
                    {format(new Date(selectedMessage.created_at), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-cream/60 mb-1">Subject</p>
                <p className="text-cream font-semibold">{selectedMessage.subject}</p>
              </div>

              <div>
                <p className="text-sm text-cream/60 mb-1">Message</p>
                <p className="text-cream whitespace-pre-wrap bg-charcoal-secondary p-4 rounded-lg border border-gold/20">
                  {selectedMessage.message}
                </p>
              </div>

              {(selectedMessage.order_id || selectedMessage.product_id) && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedMessage.order_id && (
                    <div>
                      <p className="text-sm text-cream/60 mb-1">Order ID</p>
                      <p className="text-cream">{selectedMessage.order_id}</p>
                    </div>
                  )}
                  {selectedMessage.product_id && (
                    <div>
                      <p className="text-sm text-cream/60 mb-1">Product ID</p>
                      <p className="text-cream">{selectedMessage.product_id}</p>
                    </div>
                  )}
                </div>
              )}

              <div>
                <p className="text-sm text-cream/60 mb-1">Preferred Contact</p>
                <p className="text-cream capitalize">{selectedMessage.preferred_contact_method}</p>
              </div>

              {selectedMessage.attachment_url && (
                <div>
                  <p className="text-sm text-cream/60 mb-2">Attachment</p>
                  <Button
                    onClick={() =>
                      downloadAttachment(
                        selectedMessage.attachment_url,
                        selectedMessage.attachment_name
                      )
                    }
                    variant="outline"
                    className="border-gold/30 text-cream hover:bg-gold/10"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {selectedMessage.attachment_name}
                  </Button>
                </div>
              )}

              <div>
                <p className="text-sm text-cream/60 mb-1">Status</p>
                <Select
                  value={selectedMessage.status}
                  onValueChange={(value) =>
                    updateStatus.mutate({ id: selectedMessage.id, status: value })
                  }
                >
                  <SelectTrigger className="bg-charcoal-secondary border-gold/30 text-cream">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="read">Read</SelectItem>
                    <SelectItem value="responded">Responded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="text-sm text-cream/60 mb-2">Admin Notes</p>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="bg-charcoal-secondary border-gold/30 text-cream min-h-[100px]"
                  placeholder="Add internal notes about this inquiry..."
                />
              </div>

              <Button
                onClick={handleSaveNotes}
                className="w-full bg-gradient-to-r from-gold to-gold/80 text-charcoal hover:from-gold/90 hover:to-gold/70"
              >
                Save Notes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminContactMessages;
