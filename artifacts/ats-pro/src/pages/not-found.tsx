import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md glass-panel text-center border-white/10">
        <CardContent className="pt-10 pb-8 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
            <SearchX className="h-10 w-10 text-muted-foreground" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-3">404</h1>
          <p className="text-muted-foreground mb-8 text-sm">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <Link href="/">
            <Button variant="gradient" className="w-full">
              Return Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
