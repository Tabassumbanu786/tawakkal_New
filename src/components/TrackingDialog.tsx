import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink, RefreshCw, Package, Truck, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface TrackingData {
  track_status: string | null;
  shipment_status: string;
  track_url: string;
  shipment_track: Array<{
    awb_code: string;
    current_status: string;
    delivered_to: string;
    destination: string;
    origin: string;
    consignee_name: string;
    pickup_date: string | null;
    delivered_date: string | null;
  }>;
  shipment_track_activities: Array<{
    activity: string;
    date: string;
    location: string;
  }>;
}

interface TrackingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trackingData: TrackingData | null;
  awbNumber: string;
  orderNumber: string;
  onRefresh: () => void;
  isRefreshing: boolean;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  ready_for_pickup: { label: "Ready for Pickup", color: "bg-blue-500" },
  picked: { label: "Picked Up", color: "bg-purple-500" },
  in_transit: { label: "In Transit", color: "bg-yellow-500" },
  out_for_delivery: { label: "Out for Delivery", color: "bg-orange-500" },
  delivered: { label: "Delivered", color: "bg-green-500" },
  pending: { label: "Pending", color: "bg-gray-500" },
};

export default function TrackingDialog({
  open,
  onOpenChange,
  trackingData,
  awbNumber,
  orderNumber,
  onRefresh,
  isRefreshing,
}: TrackingDialogProps) {
  if (!trackingData) return null;

  const shipment = trackingData.shipment_track?.[0];
  const status = shipment?.current_status || "pending";
  const statusInfo = statusConfig[status] || statusConfig.pending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Track Order #{orderNumber}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Overview */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">AWB Number</p>
                <p className="font-mono font-semibold">{awbNumber}</p>
              </div>
              <Badge className={`${statusInfo.color} text-white`}>
                {statusInfo.label}
              </Badge>
            </div>

            {shipment && (
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-xs text-muted-foreground">Origin</p>
                    <p className="text-sm font-medium">{shipment.origin}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-xs text-muted-foreground">Destination</p>
                    <p className="text-sm font-medium">{shipment.destination}</p>
                  </div>
                </div>
                {shipment.consignee_name && (
                  <div className="flex items-start gap-2">
                    <Package className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <p className="text-xs text-muted-foreground">Recipient</p>
                      <p className="text-sm font-medium">{shipment.consignee_name}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {trackingData.track_url && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full"
                onClick={() => window.open(trackingData.track_url, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Track on Courier Website
              </Button>
            )}
          </div>

          <Separator />

          {/* Tracking Timeline */}
          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5" />
              Tracking History
            </h3>
            
            {trackingData.shipment_track_activities && trackingData.shipment_track_activities.length > 0 ? (
              <div className="space-y-3">
                {trackingData.shipment_track_activities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex gap-3 p-3 rounded-lg border bg-card relative"
                  >
                    <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-primary" />
                    {index < trackingData.shipment_track_activities.length - 1 && (
                      <div className="absolute left-[7px] top-8 bottom-[-12px] w-px bg-border" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{activity.activity}</p>
                      {activity.location && (
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {activity.location}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(activity.date).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No tracking activities yet</p>
                <p className="text-xs mt-1">Your shipment is being prepared</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
