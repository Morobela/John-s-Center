import * as React from "react"
import useEmblaCarousel from "embla-carousel-react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const CarouselContext = React.createContext(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

const Carousel = React.forwardRef(
  (
    {
      orientation = "horizontal",
      opts,
      setApi,
      plugins,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [carouselRef, api] = useEmblaCarousel(
      {
        ...opts,
        axis: orientation === "horizontal" ? "x" : "y",
      },
      plugins
    )

    const [canScrollPrev, setCanScrollPrev] = React.useState(false)
    const [canScrollNext, setCanScrollNext] = React.useState(false)

    const onSelect = React.useCallback((api) => {
      if (!api) return

      setCanScrollPrev(api.canScrollPrev())
      setCanScrollNext(api.canScrollNext())
    }, [])

    React.useEffect(() => {
      if (!api) return

      onSelect(api)
      api.on("select", () => onSelect(api))
    }, [api, onSelect])

    const scrollPrev = React.useCallback(() => {
      if (api) api.scrollPrev()
    }, [api])

    const scrollNext = React.useCallback(() => {
      if (api) api.scrollNext()
    }, [api])

    const contextValue = React.useMemo(
      () => ({
        api,
        canScrollPrev,
        canScrollNext,
        scrollPrev,
        scrollNext,
      }),
      [api, canScrollPrev, canScrollNext, scrollPrev, scrollNext]
    )

    return (
      <CarouselContext.Provider value={contextValue}>
        <div
          ref={carouselRef}
          className={cn("relative", className)}
          {...props}
        >
          {children}

          <Button
            variant="outline"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2"
            onClick={scrollPrev}
            disabled={!canScrollPrev}
          >
            <ArrowLeft />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2"
            onClick={scrollNext}
            disabled={!canScrollNext}
          >
            <ArrowRight />
          </Button>
        </div>
      </CarouselContext.Provider>
    )
  }
)

Carousel.displayName = "Carousel"

export { Carousel, useCarousel }