import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Dialog } from '../../components/ui/Dialog';
import { Skeleton, SkeletonCard, SkeletonTable, SkeletonForm } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import { Code, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

export function DevPlayground() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { addToast } = useToastStore();

  const triggerToast = (type: 'success' | 'error' | 'warning' | 'info') => {
    addToast({
      type,
      title: `${type.toUpperCase()} Notification`,
      description: `This is a sample ${type} toast message from the MAGNAVOLT design system.`,
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-16">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Code className="h-6 w-6 text-magnavolt-accent" />
            <h1 className="text-2xl font-bold text-slate-900">Design System Component Playground</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Internal development playground displaying all active Shadcn/UI primitive components & MAGNAVOLT tokens.
          </p>
        </div>
        <Badge variant="secondary">Phase 3B Verification</Badge>
      </div>

      {/* 1. Buttons */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">1. Button Variants & Sizes</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="default">Primary Navy</Button>
          <Button variant="secondary">Accent Orange</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="ghost">Ghost</Button>
          <Button isLoading>Loading State</Button>
        </div>
      </section>

      {/* 2. Status Badges */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">2. Status Badges</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="success">Approved / InStock</Badge>
          <Badge variant="warning">InspectionRequired / Sent</Badge>
          <Badge variant="destructive">Emergency / Overdue / OutOfStock</Badge>
          <Badge variant="info">Quoted / InProgress</Badge>
          <Badge variant="neutral">Pending / Draft</Badge>
        </div>
      </section>

      {/* 3. Inputs & Forms */}
      <section className="space-y-3 max-w-md">
        <h2 className="text-lg font-semibold text-slate-800">3. Form Input Controls</h2>
        <Input placeholder="Standard text input..." />
        <Input placeholder="Input with error state..." error="This field is required." />
      </section>

      {/* 4. Notification Toasts */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">4. Global Notification Toast System</h2>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => triggerToast('success')} className="bg-emerald-600 hover:bg-emerald-700">
            <CheckCircle className="mr-2 h-4 w-4" /> Success Toast
          </Button>
          <Button onClick={() => triggerToast('error')} variant="destructive">
            <AlertCircle className="mr-2 h-4 w-4" /> Error Toast
          </Button>
          <Button onClick={() => triggerToast('warning')} className="bg-amber-600 hover:bg-amber-700">
            <AlertTriangle className="mr-2 h-4 w-4" /> Warning Toast
          </Button>
          <Button onClick={() => triggerToast('info')} className="bg-blue-600 hover:bg-blue-700">
            <Info className="mr-2 h-4 w-4" /> Info Toast
          </Button>
        </div>
      </section>

      {/* 5. Modals / Dialogs */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">5. Modal Dialog Primitives</h2>
        <Button onClick={() => setIsDialogOpen(true)} variant="outline">
          Open Demo Modal Dialog
        </Button>
        <Dialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          title="Shadcn/UI Accessible Modal Dialog"
          description="Demonstrating modal dialog primitive with MAGNAVOLT design system tokens."
        >
          <p className="text-sm text-slate-600 mb-4">
            This dialog is accessible, keyboard controllable, and styled with high-contrast B2B themes.
          </p>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsDialogOpen(false)}>Confirm Action</Button>
          </div>
        </Dialog>
      </section>

      {/* 6. Skeleton Screen Loaders */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">6. Skeleton Screen Shimmer Loaders</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonForm />
        </div>
        <SkeletonTable rows={3} />
      </section>

      {/* 7. Card Layouts */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">7. Cards & Containers</h2>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Electrolux WX-628 Washer-Extractor</CardTitle>
            <CardDescription>Serial: ELX-2024-88391 • Bay 1</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Commercial laundry machinery equipment unit registered under Grand Hyatt Dubai operations account.
          </CardContent>
          <CardFooter className="justify-between">
            <Badge variant="success">Operational</Badge>
            <Button size="sm">Inspect History</Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
