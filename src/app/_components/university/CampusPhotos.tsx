
'use client'
import React, { useState, useRef, useEffect, useMemo } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '~/components/ui/carousel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import { Card, CardContent } from '~/components/ui/card';
import { cn } from '~/lib/utils';

interface Props {
  photos: { src: string; alt: string }[];
}

const CampusPhotos: React.FC<Props> = ({ photos }) => {
  const [open, setOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [thumbnailApi, setThumbnailApi] = useState<CarouselApi>();

  const plugin = useRef(
    Autoplay({ delay: 3000, stopOnInteraction: true })
  );

  const memoizedPlugins = useMemo(() => [plugin.current], []);

  const handleImageClick = (src: string) => {
    setSelectedImage(src);
    setOpen(true);
  };

  useEffect(() => {
    if (!thumbnailApi) {
      return;
    }

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();

      if (e.deltaY > 0) {
        thumbnailApi.scrollNext();
      } else if (e.deltaY < 0) {
        thumbnailApi.scrollPrev();
      }
    };

    const viewport = thumbnailApi.containerNode() as HTMLElement;
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [thumbnailApi]);


  return (
    <>
      <Carousel
        className="w-full "
        plugins={memoizedPlugins}
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{
          loop: true,
        }}
      >
        <CarouselContent>
          {photos.map((photo, index) => (
            <CarouselItem key={index}>
              <div className="p-1 ">
                <Card className="overflow-hidden cursor-pointer  border-0 shadow-none" onClick={() => handleImageClick(photo.src)}>
                  <CardContent className="flex h-120 items-center justify-center p-0">
                    <img src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>

      <Dialog open={open} onOpenChange={setOpen}>

        <DialogHeader>
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <DialogContent className="max-w-4xl p-0">
          {selectedImage && (
            <div className="p-4 bg-background rounded-lg">
              <div className="w-full h-[70vh] flex items-center justify-center mb-4">
                <img src={selectedImage} alt="Enlarged campus view" className="max-w-full max-h-[70vh] object-contain rounded-lg" />
              </div>
              <Carousel
                setApi={setThumbnailApi}
                opts={{ align: "start", dragFree: true }}
              >
                <CarouselContent className="-ml-2">
                  {photos.map((photo) => (
                    <CarouselItem key={photo.src} className="basis-1/4 sm:basis-1/5 md:basis-1/6 pl-2">
                      <div
                        className={cn(
                          "aspect-video overflow-hidden rounded-md cursor-pointer border-2",
                          photo.src === selectedImage ? "border-primary" : "border-transparent"
                        )}
                        onClick={() => setSelectedImage(photo.src)}
                      >
                        <img src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>

                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CampusPhotos;
