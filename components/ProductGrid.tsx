"use client";

import { Product } from "../data/products";
import { motion, AnimatePresence } from "framer-motion";

type Props = {
  products: Product[];
};

export function ProductGrid({ products }: Props) {
  return (
    <div className="w-full bg-white">
      <AnimatePresence>
        <motion.ul
          layout
          className="grid grid-cols-2 gap-[2px] px-0"
          initial={false}
        >
          {products.map((product, index) => (
            <motion.li
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              transition={{
                duration: 0.2,
                ease: "easeOut",
                delay: index * 0.04, // <-- sequenza: ogni card leggermente dopo la precedente
              }}
            >
              <a
                href={product.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-white overflow-hidden"
              >
                <div className="w-full aspect-square overflow-hidden">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-3">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wide">
                    {product.tags.join(" · ")}
                  </div>
                  <div className="text-base font-medium mt-1 line-clamp-2">
                    {product.name}
                  </div>
                  <div className="text-base font-semibold mt-1">
                    {product.price}
                  </div>
                </div>
              </a>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  );
}

