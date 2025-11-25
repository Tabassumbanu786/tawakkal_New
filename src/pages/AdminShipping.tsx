import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminShipping() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isTesting, setIsTesting] = useState(false);

  const [formData, setFormData] = useState({
    providerName: "velocity",
    displayName: "Velocity ShipFast",
    baseUrl: "https://shazam.velocity.in/custom",
    environment: "production",
    isActive: false,
    channelId: "",
    pickupLocation: "",
    warehouseId: "",
    pickupName: "",
    pickupAddress: "",
    pickupCity: "",
    pickupState: "",
    pickupPincode: "",
    pickupPhone: "",
  });

  // Fetch existing provider settings
  const { data: provider, isLoading } = useQuery({
    queryKey: ["shipping-provider", "velocity"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shipping_providers")
        .select("*")
        .eq("provider_name", "velocity")
        .single();

      if (error && error.code !== "PGRST116") throw error;
      
      if (data) {
        const pickupAddr = data.pickup_address as any || {};
        setFormData({
          providerName: data.provider_name,
          displayName: data.display_name,
          baseUrl: data.base_url,
          environment: data.environment,
          isActive: data.is_active,
          channelId: data.channel_id || "",
          pickupLocation: data.pickup_location || "",
          warehouseId: data.warehouse_id || "",
          pickupName: pickupAddr.name || "",
          pickupAddress: pickupAddr.address_line1 || "",
          pickupCity: pickupAddr.city || "",
          pickupState: pickupAddr.state || "",
          pickupPincode: pickupAddr.postal_code || "",
          pickupPhone: pickupAddr.phone || "",
        });
      }
      
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const pickupAddress = {
        name: formData.pickupName,
        address_line1: formData.pickupAddress,
        city: formData.pickupCity,
        state: formData.pickupState,
        postal_code: formData.pickupPincode,
        phone: formData.pickupPhone,
      };

      const payload = {
        provider_name: formData.providerName,
        display_name: formData.displayName,
        base_url: formData.baseUrl,
        environment: formData.environment,
        is_active: formData.isActive,
        channel_id: formData.channelId,
        pickup_location: formData.pickupLocation,
        warehouse_id: formData.warehouseId,
        pickup_address: pickupAddress,
      };

      if (provider) {
        const { error } = await supabase
          .from("shipping_providers")
          .update(payload)
          .eq("id", provider.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("shipping_providers")
          .insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipping-provider"] });
      toast({
        title: "Settings saved",
        description: "Velocity shipping provider settings updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const testConnection = async () => {
    setIsTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke('velocity-check-serviceability', {
        body: {
          deliveryPincode: "400001",
          weight: 0.5,
          cod: true,
        },
      });

      if (error) throw error;

      toast({
        title: "Connection successful",
        description: data.serviceable 
          ? "Velocity API is working correctly" 
          : "API responded but pincode not serviceable",
      });
    } catch (error: any) {
      toast({
        title: "Connection failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Velocity ShipFast Configuration</CardTitle>
          <CardDescription>
            Configure Velocity ShipFast API for automatic shipment creation and tracking with forward order orchestration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* API Configuration */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">API Configuration</h3>
            
            <div className="grid gap-4">
              <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium">Credentials Security</p>
                <p className="text-sm text-muted-foreground">
                  Velocity ShipFast API credentials (Username and Password) are stored securely in encrypted backend secrets.
                  These are never exposed to the frontend and are used for token-based authentication.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Credentials: VELOCITY_USERNAME and VELOCITY_PASSWORD
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="channelId">Channel ID *</Label>
                <Input
                  id="channelId"
                  value={formData.channelId}
                  onChange={(e) => setFormData({ ...formData, channelId: e.target.value })}
                  placeholder="e.g., 27202"
                />
                <p className="text-xs text-muted-foreground">
                  Your Velocity channel ID for order creation
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="pickupLocation">Pickup Location Name *</Label>
                <Input
                  id="pickupLocation"
                  value={formData.pickupLocation}
                  onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                  placeholder="e.g., HomeNew"
                />
                <p className="text-xs text-muted-foreground">
                  Pickup location identifier registered with Velocity
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="warehouseId">Warehouse ID *</Label>
                <Input
                  id="warehouseId"
                  value={formData.warehouseId}
                  onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                  placeholder="e.g., WHAM9D"
                />
                <p className="text-xs text-muted-foreground">
                  Your Velocity warehouse identifier
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="baseUrl">Base URL</Label>
                <Input
                  id="baseUrl"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                  placeholder="https://shazam.velocity.in/custom"
                  disabled
                />
                <p className="text-xs text-muted-foreground">
                  ShipFast API endpoint (fixed)
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="environment">Environment</Label>
                <Select
                  value={formData.environment}
                  onValueChange={(value) => setFormData({ ...formData, environment: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="test">Test</SelectItem>
                    <SelectItem value="production">Production</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Pickup Address */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Pickup Address (Your Warehouse)</h3>
            
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="pickupName">Name *</Label>
                <Input
                  id="pickupName"
                  value={formData.pickupName}
                  onChange={(e) => setFormData({ ...formData, pickupName: e.target.value })}
                  placeholder="Store/Warehouse name"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="pickupAddress">Address *</Label>
                <Input
                  id="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  placeholder="Full address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="pickupCity">City *</Label>
                  <Input
                    id="pickupCity"
                    value={formData.pickupCity}
                    onChange={(e) => setFormData({ ...formData, pickupCity: e.target.value })}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="pickupState">State *</Label>
                  <Input
                    id="pickupState"
                    value={formData.pickupState}
                    onChange={(e) => setFormData({ ...formData, pickupState: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="pickupPincode">Pincode *</Label>
                  <Input
                    id="pickupPincode"
                    value={formData.pickupPincode}
                    onChange={(e) => setFormData({ ...formData, pickupPincode: e.target.value })}
                    placeholder="6-digit pincode"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="pickupPhone">Phone *</Label>
                  <Input
                    id="pickupPhone"
                    value={formData.pickupPhone}
                    onChange={(e) => setFormData({ ...formData, pickupPhone: e.target.value })}
                    placeholder="10-digit phone"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Active Toggle */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label>Enable Velocity Shipping</Label>
              <p className="text-sm text-muted-foreground">
                Automatically create shipments for new orders
              </p>
            </div>
            <Switch
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "Saving..." : "Save Settings"}
            </Button>
            
            <Button
              variant="outline"
              onClick={testConnection}
              disabled={isTesting}
            >
              {isTesting ? "Testing..." : "Test Connection"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
