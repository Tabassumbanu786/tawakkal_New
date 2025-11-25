import { useState } from 'react';
import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePaymentProviders, useUpdatePaymentProvider } from '@/hooks/usePaymentProviders';
import { Loader2 } from 'lucide-react';

export default function AdminPaymentProviders() {
  const { data: providers, isLoading } = usePaymentProviders();
  const updateProvider = useUpdatePaymentProvider();

  const phonepeProvider = providers?.find(p => p.provider_name === 'phonepe');
  const paypalProvider = providers?.find(p => p.provider_name === 'paypal');

  const [phonepeData, setPhonepeData] = useState({
    merchant_id: '',
    salt_key: '',
    salt_index: '',
    client_id: '',
    client_secret: '',
    environment: 'production',
    is_active: false,
  });

  const [paypalData, setPaypalData] = useState({
    client_id: '',
    client_secret: '',
    environment: 'sandbox',
    is_active: false,
  });

  // Sync state with loaded data
  React.useEffect(() => {
    if (phonepeProvider) {
      setPhonepeData({
        merchant_id: phonepeProvider.credentials?.merchant_id || '',
        salt_key: phonepeProvider.credentials?.salt_key || '',
        salt_index: phonepeProvider.credentials?.salt_index || '',
        client_id: phonepeProvider.credentials?.client_id || '',
        client_secret: phonepeProvider.credentials?.client_secret || '',
        environment: phonepeProvider.environment || 'production',
        is_active: phonepeProvider.is_active || false,
      });
    }
  }, [phonepeProvider]);

  React.useEffect(() => {
    if (paypalProvider) {
      setPaypalData({
        client_id: paypalProvider.credentials?.client_id || '',
        client_secret: paypalProvider.credentials?.client_secret || '',
        environment: paypalProvider.environment || 'sandbox',
        is_active: paypalProvider.is_active || false,
      });
    }
  }, [paypalProvider]);

  const handlePhonePeSave = () => {
    if (!phonepeProvider) return;
    
    updateProvider.mutate({
      id: phonepeProvider.id,
      updates: {
        credentials: {
          merchant_id: phonepeData.merchant_id,
          salt_key: phonepeData.salt_key,
          salt_index: phonepeData.salt_index,
          client_id: phonepeData.client_id,
          client_secret: phonepeData.client_secret,
        },
        environment: phonepeData.environment,
        is_active: phonepeData.is_active,
      },
    });
  };

  const handlePayPalSave = () => {
    if (!paypalProvider) return;
    
    updateProvider.mutate({
      id: paypalProvider.id,
      updates: {
        credentials: {
          client_id: paypalData.client_id,
          client_secret: paypalData.client_secret,
        },
        environment: paypalData.environment,
        is_active: paypalData.is_active,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Payment Provider Configuration</CardTitle>
          <CardDescription>
            Manage payment gateway credentials and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="phonepe">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="phonepe">PhonePe</TabsTrigger>
              <TabsTrigger value="paypal">PayPal</TabsTrigger>
            </TabsList>

            <TabsContent value="phonepe" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="phonepe-active">Enable PhonePe</Label>
                <Switch
                  id="phonepe-active"
                  checked={phonepeData.is_active}
                  onCheckedChange={(checked) =>
                    setPhonepeData({ ...phonepeData, is_active: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phonepe-env">Environment</Label>
                <Select
                  value={phonepeData.environment}
                  onValueChange={(value) =>
                    setPhonepeData({ ...phonepeData, environment: value })
                  }
                >
                  <SelectTrigger id="phonepe-env">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="production">Production</SelectItem>
                    <SelectItem value="sandbox">Sandbox</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phonepe-merchant-id">Merchant ID</Label>
                <Input
                  id="phonepe-merchant-id"
                  type="text"
                  value={phonepeData.merchant_id}
                  onChange={(e) =>
                    setPhonepeData({ ...phonepeData, merchant_id: e.target.value })
                  }
                  placeholder="Enter PhonePe Merchant ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phonepe-salt-key">Salt Key</Label>
                <Input
                  id="phonepe-salt-key"
                  type="password"
                  value={phonepeData.salt_key}
                  onChange={(e) =>
                    setPhonepeData({ ...phonepeData, salt_key: e.target.value })
                  }
                  placeholder="Enter Salt Key"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phonepe-salt-index">Salt Index</Label>
                <Input
                  id="phonepe-salt-index"
                  type="text"
                  value={phonepeData.salt_index}
                  onChange={(e) =>
                    setPhonepeData({ ...phonepeData, salt_index: e.target.value })
                  }
                  placeholder="Enter Salt Index"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phonepe-client-id">Client ID</Label>
                <Input
                  id="phonepe-client-id"
                  type="text"
                  value={phonepeData.client_id}
                  onChange={(e) =>
                    setPhonepeData({ ...phonepeData, client_id: e.target.value })
                  }
                  placeholder="Enter Client ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phonepe-client-secret">Client Secret</Label>
                <Input
                  id="phonepe-client-secret"
                  type="password"
                  value={phonepeData.client_secret}
                  onChange={(e) =>
                    setPhonepeData({ ...phonepeData, client_secret: e.target.value })
                  }
                  placeholder="Enter Client Secret"
                />
              </div>

              <Button
                onClick={handlePhonePeSave}
                disabled={updateProvider.isPending}
                className="w-full"
              >
                {updateProvider.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save PhonePe Configuration
              </Button>
            </TabsContent>

            <TabsContent value="paypal" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="paypal-active">Enable PayPal</Label>
                <Switch
                  id="paypal-active"
                  checked={paypalData.is_active}
                  onCheckedChange={(checked) =>
                    setPaypalData({ ...paypalData, is_active: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paypal-env">Environment</Label>
                <Select
                  value={paypalData.environment}
                  onValueChange={(value) =>
                    setPaypalData({ ...paypalData, environment: value })
                  }
                >
                  <SelectTrigger id="paypal-env">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">Sandbox</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paypal-client-id">Client ID</Label>
                <Input
                  id="paypal-client-id"
                  type="text"
                  value={paypalData.client_id}
                  onChange={(e) =>
                    setPaypalData({ ...paypalData, client_id: e.target.value })
                  }
                  placeholder="Enter PayPal Client ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paypal-client-secret">Client Secret</Label>
                <Input
                  id="paypal-client-secret"
                  type="password"
                  value={paypalData.client_secret}
                  onChange={(e) =>
                    setPaypalData({ ...paypalData, client_secret: e.target.value })
                  }
                  placeholder="Enter PayPal Client Secret"
                />
              </div>

              <Button
                onClick={handlePayPalSave}
                disabled={updateProvider.isPending}
                className="w-full"
              >
                {updateProvider.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save PayPal Configuration
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
