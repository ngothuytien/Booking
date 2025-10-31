"use client";

import { Carousel, CarouselProps } from "antd";
import { CarouselRef } from "antd/lib/carousel";
import { ForwardedRef, forwardRef } from "react";

export interface AppCarouselProps extends CarouselProps {}

const AppCarousel = forwardRef(
  (props: AppCarouselProps, ref: ForwardedRef<CarouselRef>) => {
    return <Carousel {...props} ref={ref} />;
  }
);

AppCarousel.displayName = "AppCarousel";

export default AppCarousel;
