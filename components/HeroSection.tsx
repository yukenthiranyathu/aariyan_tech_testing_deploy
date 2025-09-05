"use client";
import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

// Local images
import watch from "@/public/watch.png";
import mouse from "@/public/mouse.png";
import mobile from "@/public/mobile.png";
import headPhone from "@/public/headphone.png";
import earPhone from "@/public/earphone.png";
import cover from "@/public/cover.png";

const Homepage = ({ templates }: any) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto slide effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % templates.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % templates.length);

  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + templates.length) % templates.length);

  return (
    <div className=" bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[600px] sm:h-[500px] bg-gradient-to-r from-blue-600 to-indigo-700 overflow-hidden">
        {/* Slides */}
        <div className="absolute inset-0">
          {templates.map((slide: any, index: any) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                index === currentSlide ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="flex flex-col-reverse lg:flex-row items-center justify-between h-full max-w-7xl mx-auto px-6">
                {/* Text Content */}
                <div className="w-full lg:w-1/2 text-center lg:text-left text-white">
                  {slide.is_discount ? (
                    <div className="inline-block px-4 py-1 bg-white/20 rounded-full text-sm font-medium mb-4">
                      {slide.discount_percentage} % OFF
                    </div>
                  ) : (
                    ""
                  )}

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 leading-tight">
                    {slide.title}
                  </h1>
                  <h2 className="text-lg sm:text-xl lg:text-2xl text-blue-100 mb-6">
                    {slide.subtitle}
                  </h2>
                  <p className="text-base sm:text-lg text-blue-200 mb-8 max-w-lg mx-auto lg:mx-0">
                    {slide.description}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                    {slide.button_one_name !== "" ? (
                      <button
                        onClick={() =>
                          (window.location.href = slide.button_one_link)
                        }
                        className="px-6 py-3 bg-white text-blue-700 rounded-xl font-semibold shadow-md hover:bg-gray-100 hover:scale-105 transition"
                      >
                        {slide.button_one_name}
                      </button>
                    ) : (
                      ""
                    )}
                    {slide.button_two_name !== "" ? (
                      <button
                        onClick={() =>
                          (window.location.href = slide.button_two_link)
                        }
                        className="px-6 py-3 border border-white text-white rounded-xl font-semibold hover:bg-white hover:text-blue-700 transition"
                      >
                        {slide.button_two_name}
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
                {/* Image */}
                <div className="w-full lg:w-1/2 flex justify-center">
                  <Image
                    src={slide.image}
                    width={480}
                    height={480}
                    alt={slide.title}
                    className="w-64 sm:w-80 lg:w-[420px] object-contain transform hover:scale-105 transition duration-700"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 sm:p-3 bg-white/30 hover:bg-white/40 rounded-full transition"
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 sm:p-3 bg-white/30 hover:bg-white/40 rounded-full transition"
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
          {templates.map((_: any, index: any) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition ${
                index === currentSlide ? "bg-white" : "bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Homepage;
