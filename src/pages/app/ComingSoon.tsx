import { Card } from "@/components/ui/card";
import { Clock } from "@phosphor-icons/react";

export default function ComingSoon({ title, body }: { title: string; body?: string }) {
  return (
    <div className="container-wide py-8">
      <Card className="p-12 text-center">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground max-w-md mx-auto">{body ?? "This page is part of an upcoming batch. The full experience drops in the next build."}</p>
      </Card>
    </div>
  );
}
