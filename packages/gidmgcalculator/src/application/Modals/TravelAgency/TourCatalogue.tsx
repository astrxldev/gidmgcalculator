import { ChevronRightIcon } from "lucide-react";
import { Button, Checkbox } from "@/components/domain";

import type { TourKey } from "@/types";

import { TOURS } from "@/lib/tour-operator/catalogue";
import { useToursStore } from "@Store/tours";
import { setTourFinished } from "@Store/tours/actions";

type TourCatalogueProps = {
  onStartTour?: (key: TourKey) => void;
};

export function TourCatalogue({ onStartTour }: TourCatalogueProps) {
  const finishedTours = useToursStore((state) => state.finishedTours);

  return (
    <div>
      {TOURS.map((tour) => (
        <div key={tour.key} className="p-3 bg-card rounded-md">
          <p className="text-lg font-semibold">{tour.title}</p>
          <p className="text-sm text-muted-foreground">{tour.description}</p>

          <div className="mt-2 flex items-center justify-between">
            <Checkbox
              checked={!!finishedTours[tour.key]}
              onChange={(checked) => setTourFinished(tour.key, checked)}
            >
              Finished
            </Checkbox>

            <Button
              size="small"
              className="ml-auto shrink-0 gap-0"
              icon={<ChevronRightIcon className="text-lg" />}
              onClick={() => onStartTour?.(tour.key)}
            >
              Start
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
