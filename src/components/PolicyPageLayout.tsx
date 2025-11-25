import { ReactNode, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Shield, Lock, Eye, FileText, Mail, Phone, MapPin, Clock, Package, CreditCard, RefreshCw, Truck } from "lucide-react";
import { motion } from "framer-motion";

interface PolicyPageLayoutProps {
  pageKey: string;
  defaultTitle: string;
  defaultMetaDescription: string;
  primaryIcon: React.ElementType;
  secondaryIcon: React.ElementType;
}

const PolicyPageLayout = ({ 
  pageKey, 
  defaultTitle, 
  defaultMetaDescription,
  primaryIcon: PrimaryIcon,
  secondaryIcon: SecondaryIcon
}: PolicyPageLayoutProps) => {
  const [content, setContent] = useState<string>("");
  const [title, setTitle] = useState<string>(defaultTitle);
  const [metaTitle, setMetaTitle] = useState<string>("");
  const [metaDescription, setMetaDescription] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchPageContent();
  }, []);

  useEffect(() => {
    document.title = metaTitle || `${defaultTitle} - Tawakkal Watches`;
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && metaDescription) {
      metaDesc.setAttribute("content", metaDescription);
    }
  }, [metaTitle, metaDescription, defaultTitle]);

  const fetchPageContent = async () => {
    try {
      const { data, error } = await supabase
        .from("cms_pages")
        .select("*")
        .eq("page_key", pageKey)
        .eq("is_active", true)
        .single();

      if (error) throw error;

      if (data) {
        setContent(data.content);
        setTitle(data.title);
        setMetaTitle(data.meta_title || data.title);
        setMetaDescription(data.meta_description || "");
      }
    } catch (error) {
      console.error(`Error fetching ${pageKey}:`, error);
      toast({
        title: "Error",
        description: `Failed to load ${defaultTitle.toLowerCase()}`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const parseContent = (text: string) => {
    const sections = text.split('\n\n');
    let sectionIndex = 0;

    return sections.map((section, idx) => {
      const lines = section.split('\n');
      const firstLine = lines[0];

      // Main heading with icon
      if (firstLine.includes('Policy') || firstLine.includes('Terms') || firstLine.includes('Payment')) {
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full"></div>
                <PrimaryIcon className="w-20 h-20 text-primary relative z-10" />
              </div>
            </div>
            <h4 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent mb-4">
              {firstLine}
            </h4>
            {lines.slice(1).map((line, i) => (
              <p key={i} className="text-muted-foreground text-base">{line}</p>
            ))}
          </motion.div>
        );
      }

      // Numbered sections (1., 2., etc.)
      if (/^\d+\./.test(firstLine)) {
        sectionIndex++;
        const icons = [Shield, Lock, FileText, Clock, Eye, Mail, MapPin, Phone, Package, Truck, RefreshCw, CreditCard];
        const Icon = icons[sectionIndex % icons.length];
        
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: sectionIndex * 0.1 }}
            className="mb-8 p-6 rounded-xl bg-gradient-to-br from-card via-card to-muted/20 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/10 text-primary flex-shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  {firstLine}
                </h2>
                <div className="space-y-3">
                  {lines.slice(1).map((line, i) => {
                    if (line.trim() === '') return null;
                    
                    // Sub-headings
                    if (/^\d+\.\d+/.test(line)) {
                      return (
                        <h3 key={i} className="text-sm font-semibold text-foreground mt-3 mb-2">
                          {line}
                        </h3>
                      );
                    }
                    
                    // List items or contact info with special icons
                    if (line.includes('Email:')) {
                      return (
                        <div key={i} className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="w-4 h-4 text-primary" />
                          <span>{line}</span>
                        </div>
                      );
                    }
                    if (line.includes('Phone:')) {
                      return (
                        <div key={i} className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="w-4 h-4 text-primary" />
                          <span>{line}</span>
                        </div>
                      );
                    }
                    
                    return (
                      <p key={i} className="text-muted-foreground text-sm leading-relaxed">
                        {line}
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        );
      }

      // Regular content
      return (
        <motion.div
          key={idx}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-4"
        >
          {lines.map((line, i) => (
            <p key={i} className="text-muted-foreground text-sm leading-relaxed mb-2">
              {line}
            </p>
          ))}
        </motion.div>
      );
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted/20"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <div className="relative z-10 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Hero banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="mb-12 p-8 rounded-2xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border border-primary/20 backdrop-blur-sm"
          >
            <div className="flex items-center justify-center gap-4 mb-4">
              <PrimaryIcon className="w-8 h-8 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Your Trust, Our Priority</h2>
              <SecondaryIcon className="w-8 h-8 text-primary" />
            </div>
            <p className="text-center text-muted-foreground max-w-2xl mx-auto">
              We are committed to transparency and ensuring the best experience for our valued customers.
            </p>
          </motion.div>

          {/* Main content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-card/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 border border-border/50"
          >
            <div className="prose prose-lg max-w-none">
              {parseContent(content)}
            </div>
          </motion.div>

          {/* Trust badges at bottom */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { icon: Shield, label: "Secure" },
              { icon: Lock, label: "Protected" },
              { icon: Eye, label: "Transparent" },
              { icon: FileText, label: "Clear Terms" }
            ].map((badge, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg text-center group"
              >
                <badge.icon className="w-8 h-8 mx-auto mb-2 text-primary group-hover:scale-110 transition-transform" />
                <p className="text-sm font-medium text-muted-foreground">{badge.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PolicyPageLayout;
