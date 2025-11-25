import { Check, Package, Truck, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrackingEvent {
  status: string;
  timestamp: string;
  message: string;
  location?: string;
}

interface ShipmentTimelineProps {
  events: TrackingEvent[];
  currentStatus: string;
}

const statusConfig = {
  created: { label: "Order Placed", icon: Package, order: 0 },
  picked: { label: "Picked Up", icon: Package, order: 1 },
  in_transit: { label: "In Transit", icon: Truck, order: 2 },
  out_for_delivery: { label: "Out for Delivery", icon: Truck, order: 3 },
  delivered: { label: "Delivered", icon: Home, order: 4 },
};

export default function ShipmentTimeline({ events, currentStatus }: ShipmentTimelineProps) {
  const statuses = Object.keys(statusConfig);
  const currentStatusOrder = statusConfig[currentStatus as keyof typeof statusConfig]?.order ?? 0;

  return (
    <div className="space-y-6">
      {/* Visual Timeline */}
      <div className="flex items-center justify-between">
        {statuses.map((status, index) => {
          const config = statusConfig[status as keyof typeof statusConfig];
          const Icon = config.icon;
          const isActive = config.order <= currentStatusOrder;
          const isCurrent = config.order === currentStatusOrder;

          return (
            <div key={status} className="flex flex-col items-center flex-1">
              <div className="flex items-center w-full">
                {index > 0 && (
                  <div
                    className={cn(
                      "flex-1 h-1 transition-colors",
                      isActive ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
                <div
                  className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-full border-2 transition-colors",
                    isActive
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-background border-border text-muted-foreground",
                    isCurrent && "ring-4 ring-primary/20"
                  )}
                >
                  {isActive ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                {index < statuses.length - 1 && (
                  <div
                    className={cn(
                      "flex-1 h-1 transition-colors",
                      config.order < currentStatusOrder ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
              </div>
              <p
                className={cn(
                  "mt-2 text-xs text-center transition-colors",
                  isActive ? "text-foreground font-medium" : "text-muted-foreground"
                )}
              >
                {config.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Detailed Events */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm">Tracking History</h4>
        <div className="space-y-2">
          {events
            .slice()
            .reverse()
            .map((event, index) => (
              <div
                key={index}
                className="flex gap-3 p-3 rounded-lg border bg-card text-card-foreground"
              >
                <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-primary" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{event.message}</p>
                  {event.location && (
                    <p className="text-xs text-muted-foreground mt-0.5">{event.location}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
