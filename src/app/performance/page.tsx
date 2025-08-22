
import { ModelStatus } from '@/components/dashboard/model-status';

export default function PerformancePage() {
  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <h1 className="text-2xl font-bold">Model Performance</h1>
      <p className="text-muted-foreground">
        Analyze the performance metrics of the AI trading model.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ModelStatus />
        <ModelStatus />
      </div>
    </div>
  );
}
