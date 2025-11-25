import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import ShipmentTimeline from "@/components/ShipmentTimeline";
import { Package, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function TrackOrder() {
  const { toast } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: tracking, isLoading, refetch } = useQuery({
    queryKey: ["track-shipment", searchQuery],
    queryFn: async () => {
      if (!searchQuery) return null;

      // Try searching by AWB number first
      let { data, error } = await supabase
        .from("shipment_tracking")
        .select(`
          *,
          orders (
            order_number,
            total,
            created_at,
            status,
            payment_method
          )
        `)
        .eq("awb_number", searchQuery)
        .single();

      // If not found, try searching by order number
      if (error || !data) {
        const { data: orderData } = await supabase
          .from("orders")
          .select("id")
          .eq("order_number", searchQuery)
          .single();

        if (orderData) {
          const { data: trackingData } = await supabase
            .from("shipment_tracking")
            .select(`
              *,
              orders (
                order_number,
                total,
                created_at,
                status,
                payment_method
              )
            `)
            .eq("order_id", orderData.id)
            .single();

          data = trackingData;
        }
      }

      if (!data) {
        throw new Error("Shipment not found. Please check your AWB or Order number.");
      }

      return data;
    },
    enabled: !!searchQuery,
    retry: false,
  });

  const handleSearch = () => {
    if (!searchInput.trim()) {
      toast({
        title: "Enter tracking details",
        description: "Please enter AWB number or Order number",
        variant: "destructive",
      });
      return;
    }
    setSearchQuery(searchInput.trim());
  };

  const refreshTracking = async () => {
    if (!tracking?.awb_number) return;

    try {
      const { error } = await supabase.functions.invoke('velocity-track-shipment', {
        body: { awbNumber: tracking.awb_number },
      });

      if (error) throw error;

      toast({
        title: "Tracking updated",
        description: "Latest tracking information fetched",
      });

      refetch();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-12 min-h-screen">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Track Your Order</h1>

          {/* Search Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Enter Tracking Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="search">AWB Number or Order Number</Label>
                  <Input
                    id="search"
                    placeholder="Enter AWB or Order number (e.g., ORD-20250131-00001)"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <Button onClick={handleSearch} disabled={isLoading} className="w-full">
                  {isLoading ? "Searching..." : "Track Shipment"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tracking Results */}
          {tracking && (
            <div className="space-y-6">
              {/* Order Info Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Order #{tracking.orders.order_number}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Placed on {new Date(tracking.orders.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={refreshTracking}>
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">AWB Number</p>
                      <p className="font-mono font-semibold">{tracking.awb_number}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Current Status</p>
                      <p className="font-semibold capitalize">
                        {tracking.current_status.replace(/_/g, " ")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Order Total</p>
                      <p className="font-semibold">₹{parseFloat(tracking.orders.total).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Payment Method</p>
                      <p className="font-semibold uppercase">{tracking.orders.payment_method.replace(/_/g, " ")}</p>
                    </div>
                  </div>

                  {tracking.tracking_url && (
                    <a
                      href={tracking.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-primary hover:underline"
                    >
                      View on Velocity website
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </CardContent>
              </Card>

              {/* Timeline Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipment Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <ShipmentTimeline
                    events={tracking.tracking_events || []}
                    currentStatus={tracking.current_status}
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
