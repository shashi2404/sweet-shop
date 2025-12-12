import { Button } from './ui/button';
import { ShoppingCart, AlertCircle } from 'lucide-react';

export const SweetCard = ({ sweet, onPurchase }) => {
  const isOutOfStock = sweet.quantity === 0;

  return (
    <div
      className="group relative bg-white border border-[#2D2424]/5 rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(45,36,36,0.1)] transition-all duration-300"
      data-testid={`sweet-card-${sweet.id}`}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-[#D81E5B]/10 to-[#F4A261]/10">
        {sweet.image_url ? (
          <img
            src={sweet.image_url}
            alt={sweet.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            data-testid={`sweet-image-${sweet.id}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-6xl" data-testid={`sweet-placeholder-${sweet.id}`}>🍬</div>
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center" data-testid={`out-of-stock-overlay-${sweet.id}`}>
            <div className="bg-[#E53935] text-white px-4 py-2 rounded-full font-semibold text-sm">
              Out of Stock
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-[#9E8E8E] mb-1" data-testid={`sweet-category-${sweet.id}`}>
            {sweet.category}
          </div>
          <h3 className="font-bold text-xl tracking-tight mb-1" data-testid={`sweet-name-${sweet.id}`}>
            {sweet.name}
          </h3>
          {sweet.description && (
            <p className="text-sm text-[#6D5D5D] line-clamp-2" data-testid={`sweet-description-${sweet.id}`}>
              {sweet.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="text-2xl font-bold font-serif tracking-tight text-[#D81E5B]" data-testid={`sweet-price-${sweet.id}`}>
              ${sweet.price.toFixed(2)}
            </p>
            <p className="text-xs text-[#9E8E8E]" data-testid={`sweet-stock-${sweet.id}`}>
              {isOutOfStock ? 'No stock' : `${sweet.quantity} available`}
            </p>
          </div>
          <Button
            onClick={onPurchase}
            disabled={isOutOfStock}
            className="bg-[#D81E5B] hover:bg-[#AD1849] text-white shadow-lg shadow-[#D81E5B]/20 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 rounded-full disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            size="sm"
            data-testid={`purchase-button-${sweet.id}`}
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            Buy
          </Button>
        </div>
      </div>
    </div>
  );
};
