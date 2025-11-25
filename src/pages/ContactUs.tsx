import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Helmet } from 'react-helmet';

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB
const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

const formSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address').max(255),
  phone: z.string().min(10, 'Phone number must be at least 10 characters').max(20),
  subject: z.string().min(3, 'Subject is required').max(200),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
  orderId: z.string().optional(),
  productId: z.string().optional(),
  preferredContact: z.enum(['email', 'phone']),
  attachment: z.any().optional(),
  gdprConsent: z.boolean().refine((val) => val === true, 'You must agree to be contacted'),
});

type FormData = z.infer<typeof formSchema>;

const ContactUs = () => {
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [metaTitle, setMetaTitle] = useState('Contact Us');
  const [metaDescription, setMetaDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      preferredContact: 'email',
      gdprConsent: false,
    },
  });

  const gdprConsent = watch('gdprConsent');
  const attachment = watch('attachment');

  useEffect(() => {
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('cms_pages')
        .select('*')
        .eq('page_key', 'contact-us')
        .eq('is_active', true)
        .single();

      if (error) throw error;

      if (data) {
        setContactInfo(JSON.parse(data.content));
        setMetaTitle(data.meta_title || 'Contact Us');
        setMetaDescription(data.meta_description || '');
      }
    } catch (error) {
      console.error('Error fetching contact info:', error);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    try {
      let attachmentUrl = null;
      let attachmentName = null;

      // Upload attachment if present
      if (data.attachment?.[0]) {
        const file = data.attachment[0];
        
        if (file.size > MAX_FILE_SIZE) {
          toast({
            title: 'File Too Large',
            description: 'Attachment must be less than 8MB',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }

        if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
          toast({
            title: 'Invalid File Type',
            description: 'Only images (JPEG, PNG, WEBP) and PDFs are allowed',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }

        const fileName = `${Date.now()}-${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('contact-attachments')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        attachmentUrl = uploadData.path;
        attachmentName = file.name;
      }

      // Get IP and user agent (basic info)
      const userAgent = navigator.userAgent;

      // Insert contact message
      const { error: insertError } = await supabase.from('contact_messages').insert({
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        order_id: data.orderId || null,
        product_id: data.productId || null,
        preferred_contact_method: data.preferredContact,
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
        gdpr_consent: data.gdprConsent,
        user_agent: userAgent,
        status: 'new',
      });

      if (insertError) throw insertError;

      toast({
        title: 'Message Sent Successfully',
        description: 'We will contact you within 24 hours.',
      });

      reset();
    } catch (error: any) {
      console.error('Error submitting form:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!contactInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-charcoal">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-charcoal via-charcoal to-charcoal-secondary relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gradient-to-br from-gold/5 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-gold/5 to-transparent rounded-full blur-3xl"></div>
        
        <div className="relative z-10 py-24 px-4">
          <div className="max-w-7xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-20 animate-fade-in">
              <div className="inline-block mb-4">
                <span className="text-gold text-sm font-semibold tracking-[0.3em] uppercase">Contact</span>
              </div>
              <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl text-cream mb-6 tracking-tight">
                Get In Touch
              </h1>
              <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-8"></div>
              <p className="text-xl text-cream/70 max-w-2xl mx-auto leading-relaxed">
                Experience luxury service. We're here to assist you with personalized attention.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
              {/* Contact Information - Takes 2 columns */}
              <div className="lg:col-span-2 space-y-8">
                {/* Contact Cards */}
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative bg-gradient-to-br from-charcoal-secondary/80 to-charcoal/50 backdrop-blur-xl p-10 rounded-2xl border border-gold/30 shadow-2xl">
                    <div className="mb-8">
                      <h2 className="font-serif text-3xl text-cream mb-2">Contact Information</h2>
                      <p className="text-cream/60 text-sm">Reach out through any channel</p>
                    </div>
                    
                    <div className="space-y-8">
                      <div className="flex items-start gap-5 group/item">
                        <div className="mt-1 p-3 bg-gold/10 rounded-xl border border-gold/20 group-hover/item:bg-gold/20 transition-all duration-300">
                          <Phone className="w-6 h-6 text-gold" />
                        </div>
                        <div className="flex-1">
                          <p className="text-cream/50 text-xs uppercase tracking-wider mb-2">Phone</p>
                          <p className="text-cream text-lg font-medium">{contactInfo.contactInfo.phone}</p>
                        </div>
                      </div>

                      <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"></div>

                      <div className="flex items-start gap-5 group/item">
                        <div className="mt-1 p-3 bg-gold/10 rounded-xl border border-gold/20 group-hover/item:bg-gold/20 transition-all duration-300">
                          <Mail className="w-6 h-6 text-gold" />
                        </div>
                        <div className="flex-1">
                          <p className="text-cream/50 text-xs uppercase tracking-wider mb-2">Email</p>
                          <p className="text-cream text-lg font-medium break-all">{contactInfo.contactInfo.email}</p>
                        </div>
                      </div>

                      <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"></div>

                      <div className="flex items-start gap-5 group/item">
                        <div className="mt-1 p-3 bg-gold/10 rounded-xl border border-gold/20 group-hover/item:bg-gold/20 transition-all duration-300">
                          <MapPin className="w-6 h-6 text-gold" />
                        </div>
                        <div className="flex-1">
                          <p className="text-cream/50 text-xs uppercase tracking-wider mb-2">Address</p>
                          <p className="text-cream text-lg leading-relaxed">{contactInfo.contactInfo.address}</p>
                        </div>
                      </div>

                      <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"></div>

                      <div className="flex items-start gap-5 group/item">
                        <div className="mt-1 p-3 bg-gold/10 rounded-xl border border-gold/20 group-hover/item:bg-gold/20 transition-all duration-300">
                          <Clock className="w-6 h-6 text-gold" />
                        </div>
                        <div className="flex-1">
                          <p className="text-cream/50 text-xs uppercase tracking-wider mb-2">Business Hours</p>
                          <p className="text-cream text-lg leading-relaxed whitespace-pre-line">{contactInfo.contactInfo.hours}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Map */}
                {contactInfo.mapEmbed && (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative bg-charcoal-secondary/50 backdrop-blur-xl p-2 rounded-2xl border border-gold/30 shadow-2xl overflow-hidden">
                      <iframe
                        src={contactInfo.mapEmbed}
                        width="100%"
                        height="400"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        className="rounded-xl"
                      ></iframe>
                    </div>
                  </div>
                )}
              </div>

              {/* Contact Form - Takes 3 columns */}
              <div className="lg:col-span-3">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative bg-gradient-to-br from-charcoal-secondary/80 to-charcoal/50 backdrop-blur-xl p-10 lg:p-12 rounded-2xl border border-gold/30 shadow-2xl">
                    <div className="mb-10">
                      <h2 className="font-serif text-3xl text-cream mb-2">Send Us a Message</h2>
                      <p className="text-cream/60 text-sm">We'll respond within 24 hours</p>
                    </div>
                    
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="fullName" className="text-cream/90 text-sm font-medium mb-2 block">
                            Full Name <span className="text-gold">*</span>
                          </Label>
                          <Input
                            id="fullName"
                            {...register('fullName')}
                            className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 h-12 rounded-xl"
                            placeholder="John Doe"
                          />
                          {errors.fullName && (
                            <p className="text-red-400/90 text-xs mt-2">{errors.fullName.message}</p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="email" className="text-cream/90 text-sm font-medium mb-2 block">
                            Email Address <span className="text-gold">*</span>
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            {...register('email')}
                            className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 h-12 rounded-xl"
                            placeholder="john@example.com"
                          />
                          {errors.email && (
                            <p className="text-red-400/90 text-xs mt-2">{errors.email.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="phone" className="text-cream/90 text-sm font-medium mb-2 block">
                            Phone Number <span className="text-gold">*</span>
                          </Label>
                          <Input
                            id="phone"
                            {...register('phone')}
                            className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 h-12 rounded-xl"
                            placeholder="+91 7277867866"
                          />
                          {errors.phone && (
                            <p className="text-red-400/90 text-xs mt-2">{errors.phone.message}</p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="subject" className="text-cream/90 text-sm font-medium mb-2 block">
                            Subject <span className="text-gold">*</span>
                          </Label>
                          <Input
                            id="subject"
                            {...register('subject')}
                            className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 h-12 rounded-xl"
                            placeholder="How can we help?"
                          />
                          {errors.subject && (
                            <p className="text-red-400/90 text-xs mt-2">{errors.subject.message}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="message" className="text-cream/90 text-sm font-medium mb-2 block">
                          Message <span className="text-gold">*</span>
                        </Label>
                        <Textarea
                          id="message"
                          {...register('message')}
                          className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 min-h-[140px] rounded-xl resize-none"
                          placeholder="Tell us more about your inquiry..."
                        />
                        {errors.message && (
                          <p className="text-red-400/90 text-xs mt-2">{errors.message.message}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="orderId" className="text-cream/90 text-sm font-medium mb-2 block">
                            Order ID <span className="text-cream/40">(Optional)</span>
                          </Label>
                          <Input
                            id="orderId"
                            {...register('orderId')}
                            className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 h-12 rounded-xl"
                            placeholder="ORD-123"
                          />
                        </div>

                        <div>
                          <Label htmlFor="productId" className="text-cream/90 text-sm font-medium mb-2 block">
                            Product ID <span className="text-cream/40">(Optional)</span>
                          </Label>
                          <Input
                            id="productId"
                            {...register('productId')}
                            className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 h-12 rounded-xl"
                            placeholder="PROD-456"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-cream/90 text-sm font-medium mb-3 block">
                          Preferred Contact Method <span className="text-gold">*</span>
                        </Label>
                        <RadioGroup
                          defaultValue="email"
                          onValueChange={(value) => setValue('preferredContact', value as 'email' | 'phone')}
                          className="flex gap-6"
                        >
                          <div className="flex items-center space-x-3 bg-charcoal/30 px-6 py-3 rounded-xl border border-gold/20 hover:border-gold/40 transition-all duration-300">
                            <RadioGroupItem value="email" id="email-radio" className="border-gold/60" />
                            <Label htmlFor="email-radio" className="text-cream font-normal cursor-pointer">Email</Label>
                          </div>
                          <div className="flex items-center space-x-3 bg-charcoal/30 px-6 py-3 rounded-xl border border-gold/20 hover:border-gold/40 transition-all duration-300">
                            <RadioGroupItem value="phone" id="phone-radio" className="border-gold/60" />
                            <Label htmlFor="phone-radio" className="text-cream font-normal cursor-pointer">Phone</Label>
                          </div>
                        </RadioGroup>
                      </div>

                      <div>
                        <Label htmlFor="attachment" className="text-cream/90 text-sm font-medium mb-2 block">
                          Attachment <span className="text-cream/40">(Optional - Max 8MB)</span>
                        </Label>
                        <Input
                          id="attachment"
                          type="file"
                          {...register('attachment')}
                          className="bg-charcoal/50 border-gold/40 text-cream placeholder:text-cream/30 focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-300 rounded-xl file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gold/10 file:text-gold hover:file:bg-gold/20 file:transition-all"
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                        />
                        {attachment?.[0] && (
                          <p className="text-cream/60 text-xs mt-2 bg-gold/5 px-3 py-2 rounded-lg inline-block">
                            Selected: {attachment[0].name} ({(attachment[0].size / 1024 / 1024).toFixed(2)}MB)
                          </p>
                        )}
                      </div>

                      <div className="bg-charcoal/30 p-5 rounded-xl border border-gold/20">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            id="gdprConsent"
                            checked={gdprConsent}
                            onCheckedChange={(checked) => setValue('gdprConsent', checked as boolean)}
                            className="mt-1 border-gold/60 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                          />
                          <Label htmlFor="gdprConsent" className="text-cream/80 text-sm font-normal leading-relaxed cursor-pointer">
                            I agree to be contacted regarding my inquiry and understand my data will be processed according to the privacy policy. <span className="text-gold">*</span>
                          </Label>
                        </div>
                        {errors.gdprConsent && (
                          <p className="text-red-400/90 text-xs mt-2 ml-8">{errors.gdprConsent.message}</p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-gold via-gold to-gold/90 text-white hover:from-gold/90 hover:via-gold/80 hover:to-gold/70 font-semibold py-7 text-lg rounded-xl shadow-lg shadow-gold/20 hover:shadow-xl hover:shadow-gold/30 transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="w-5 h-5 border-2 border-charcoal/30 border-t-charcoal rounded-full animate-spin"></span>
                            Sending...
                          </span>
                        ) : (
                          'Send Message'
                        )}
                      </Button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUs;
