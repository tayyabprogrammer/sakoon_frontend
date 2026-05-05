import React from 'react';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiEye } from 'react-icons/fi';

const ProductCard = ({ product, sale }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      // Card Container: Luxury white with subtle golden border on hover
      className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-amber-500 transition-all duration-500 shadow-sm hover:shadow-2xl relative"
    >
      {/* Sale Tag - Golden Gradient */}
      {sale && (
        <div className="absolute top-4 left-4 z-20 bg-gradient-to-r from-amber-400 to-yellow-600 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
          On Sale
        </div>
      )}

      {/* Image Container with Fixed Aspect Ratio (Same Size for All) */}
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          // object-cover ensures image fills the area without stretching
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-4">
          <button className="p-3 bg-white rounded-full text-gray-900 hover:bg-amber-500 hover:text-white transition-colors">
            <FiEye size={20} />
          </button>
          <button className="p-3 bg-white rounded-full text-gray-900 hover:bg-amber-500 hover:text-white transition-colors">
            <FiShoppingCart size={20} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-5 text-center">
        <p className="text-[10px] text-amber-600 font-bold uppercase tracking-[0.2em] mb-1">Premium WallSheet</p>
        <h3 className="text-lg font-bold text-gray-800 line-clamp-1 group-hover:text-amber-600 transition-colors">
          {product.name}
        </h3>
        
        <div className="mt-3 flex items-center justify-center space-x-2">
          <span className="text-xl font-black text-gray-900">Rs. {product.price}</span>
          {sale && <span className="text-sm text-gray-400 line-through">Rs. {product.price + 500}</span>}
        </div>

        {/* Golden Border Button */}
        <button className="mt-5 w-full border-2 border-amber-500 text-amber-600 font-bold py-2 rounded-xl group-hover:bg-amber-500 group-hover:text-white transition-all duration-300">
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;