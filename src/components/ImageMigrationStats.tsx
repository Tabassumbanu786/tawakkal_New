import { Card, CardContent } from '@/components/ui/card';
import { Database, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface StatsProps {
  total: number;
  pending: number;
  success: number;
  failed: number;
  inProgress: number;
}

export function ImageMigrationStats({ total, pending, success, failed, inProgress }: StatsProps) {
  const getPercentage = (value: number) => {
    if (total === 0) return '0%';
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  return (
    <div className="grid gap-4 md:grid-cols-5">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <Database className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{total}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <Clock className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">{pending}</p>
              <p className="text-xs text-muted-foreground">{getPercentage(pending)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Success</p>
              <p className="text-2xl font-bold">{success}</p>
              <p className="text-xs text-muted-foreground">{getPercentage(success)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <XCircle className="h-8 w-8 text-red-500" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Failed</p>
              <p className="text-2xl font-bold">{failed}</p>
              <p className="text-xs text-muted-foreground">{getPercentage(failed)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <Loader2 className="h-8 w-8 text-purple-500 animate-spin" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold">{inProgress}</p>
              <p className="text-xs text-muted-foreground">{getPercentage(inProgress)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
