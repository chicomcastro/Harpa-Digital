import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border/50 shadow-xl">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <h1 className="text-2xl font-bold text-foreground">Página não encontrada</h1>
          </div>
          
          <p className="mt-4 text-muted-foreground text-sm">
            O hino ou página que você procura não existe ou foi movido.
          </p>

          <div className="mt-6">
            <Link href="/">
              <button className="w-full inline-flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar ao Início
              </button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
