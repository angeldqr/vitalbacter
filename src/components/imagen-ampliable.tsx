import Image from "next/image";
import { X, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw";

/** Captura en una tarjeta; al tocarla se abre a tamaño completo en un diálogo. */
export function ImagenAmpliable({ src, alt, width, height, children }: { src: string; alt: string; width: number; height: number; children?: React.ReactNode }) {
  return (
    <Dialog>
      <Card className="gap-0 rounded-2xl bg-blanco py-0 text-base ring-border">
        <DialogTrigger asChild>
          <button type="button" className="relative block w-full cursor-zoom-in">
            <Image src={src} alt={alt} width={width} height={height} sizes={SIZES} className="h-auto w-full" />
            <span className="absolute top-2 right-2 grid size-9 place-items-center rounded-md bg-blanco/90 text-marino ring-1 ring-marino/15">
              <ZoomIn aria-hidden="true" className="size-5" />
              <span className="sr-only">Ampliar imagen</span>
            </span>
          </button>
        </DialogTrigger>
        {children && <CardContent className="px-4 py-3">{children}</CardContent>}
      </Card>
      <DialogContent showCloseButton={false} aria-describedby={undefined} className="max-w-[calc(100%-1.5rem)] rounded-lg bg-blanco p-2 sm:max-w-3xl">
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 640px) 768px, 95vw" className="mx-auto h-auto max-h-[82dvh] w-auto rounded-md" />
        <DialogClose asChild>
          <Button variant="secondary" size="icon-xl" className="absolute top-3 right-3 ring-1 ring-marino/15" aria-label="Cerrar la imagen">
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
