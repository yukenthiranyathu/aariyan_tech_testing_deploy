"use client";

import { useState, useEffect } from "react";
import DealCard from "./DealCard";
import { getProducts } from "@/lib/api/products/route";

interface Deal {
  id: number;
  name: string;
  description: string;
  price: number;
  offer_price?: number;
  special_price?: number;
  is_offer: boolean;
  is_special: boolean;
  special_end_time: string;
  special_tags?: { name: string; color: string }[];
  images: { url: string }[];
  stock_qty: number;
  availability: string;
}

interface DealsGridProps {
  deals: Deal[];
}

export default function DealsGrid() {
  const [products, setProducts] = useState<Deal[]>([]);
  const deals = products.filter(
    (product: any) => product.is_special === true || product.is_offer === true
  );
  const [timeLeft, setTimeLeft] = useState<{ [key: number]: string }>({});
  const [cardTriggered, setCardTriggered] = useState(0);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [cardTriggered]);
  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft: { [key: number]: string } = {};

      deals.forEach((deal) => {
        const now = new Date().getTime();
        const endTime = new Date(deal.special_end_time + "Z").getTime();

        const difference = endTime - now;

        if (difference > 0) {
          const days = Math.floor(difference / (1000 * 60 * 60 * 24));
          const hours = Math.floor(
            (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
          );
          const minutes = Math.floor(
            (difference % (1000 * 60 * 60)) / (1000 * 60)
          );
          const seconds = Math.floor((difference % (1000 * 60)) / 1000);

          newTimeLeft[deal.id] = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        } else {
          newTimeLeft[deal.id] = "Deal Ended";
        }
      });

      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(timer);
  }, [deals]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {deals.map((deal) => (
        <DealCard
          key={deal.id}
          deal={deal}
          setCardTriggered={setCardTriggered}
          timeLeft={timeLeft[deal.id] || "Loading..."}
        />
      ))}
    </div>
  );
}
