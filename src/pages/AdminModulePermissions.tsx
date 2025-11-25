import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAllModulePermissions, ModuleName } from "@/hooks/useModulePermissions";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Shield, Lock } from "lucide-react";

const moduleLabels: Record<ModuleName, string> = {
  dashboard: 'Dashboard & Statistics',
  products: 'Products Management',
  brands: 'Brands Management',
  categories: 'Categories Management',
  orders: 'Orders Management',
  customers: 'Customers Management',
  coupons: 'Coupons Management',
  shipping: 'Shipping Settings',
  payment_providers: 'Payment Providers',
  cod_settings: 'COD Settings',
  cms: 'CMS Pages',
  google_reviews: 'Google Reviews',
  contact_messages: 'Contact Messages',
  csv_import: 'CSV Import',
  image_migration: 'Image Migration'
};

export default function AdminModulePermissions() {
  const { allPermissions, isLoading, updatePermission } = useAllModulePermissions();
  const { toast } = useToast();

  const handleToggle = async (id: string, currentValue: boolean, role: string, moduleName: string) => {
    try {
      await updatePermission.mutateAsync({ id, is_visible: !currentValue });
      toast({
        title: "Permission Updated",
        description: `${moduleLabels[moduleName as ModuleName]} ${!currentValue ? 'enabled' : 'disabled'} for ${role}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update permission",
        variant: "destructive",
      });
    }
  };

  const adminPermissions = allPermissions.filter(p => p.role === 'admin');
  const agentPermissions = allPermissions.filter(p => p.role === 'agent');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="h-6 w-6 text-primary" />
        <div>
          <h2 className="text-2xl font-bold">Module Permissions</h2>
          <p className="text-sm text-muted-foreground">
            Control which modules are visible to Admin and Agent roles
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Admin Permissions */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Admin Role</h3>
          </div>
          <div className="space-y-4">
            {adminPermissions.map((permission) => (
              <div key={permission.id} className="flex items-center justify-between">
                <Label htmlFor={`admin-${permission.module_name}`} className="cursor-pointer">
                  {moduleLabels[permission.module_name as ModuleName]}
                </Label>
                <Switch
                  id={`admin-${permission.module_name}`}
                  checked={permission.is_visible}
                  onCheckedChange={() => 
                    handleToggle(permission.id, permission.is_visible, 'Admin', permission.module_name)
                  }
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Agent Permissions */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Agent Role</h3>
          </div>
          <div className="space-y-4">
            {agentPermissions.map((permission) => (
              <div key={permission.id} className="flex items-center justify-between">
                <Label htmlFor={`agent-${permission.module_name}`} className="cursor-pointer">
                  {moduleLabels[permission.module_name as ModuleName]}
                </Label>
                <Switch
                  id={`agent-${permission.module_name}`}
                  checked={permission.is_visible}
                  onCheckedChange={() => 
                    handleToggle(permission.id, permission.is_visible, 'Agent', permission.module_name)
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4 bg-muted">
        <div className="flex gap-2">
          <Shield className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-medium">Permission Hierarchy:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li><strong>Super Admin:</strong> Full access to all modules including this permission management page</li>
              <li><strong>Admin:</strong> Configurable access to modules (can be restricted by Super Admin)</li>
              <li><strong>Agent:</strong> Limited access to specific modules only (Orders, Customers, Contact Messages by default)</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
