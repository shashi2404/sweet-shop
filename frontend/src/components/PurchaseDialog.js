import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Minus, Plus } from 'lucide-react';

export const PurchaseDialog = ({ open, onOpenChange, sweet, onPurchase }) => {
  const [quantity, setQuantity] = useState(1);

  const handleQuantityChange = (value) => {
    const newQuantity = Math.max(1, Math.min(value, sweet?.quantity || 1));
    setQuantity(newQuantity);
  };

  const handlePurchase = () => {
    if (sweet) {
      onPurchase(sweet.id, quantity);
      setQuantity(1);
    }
  };

  if (!sweet) return null;

  const total = (sweet.price * quantity).toFixed(2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="purchase-dialog">
        <DialogHeader>
          <DialogTitle className="text-2xl" data-testid="purchase-dialog-title">Purchase {sweet.name}</DialogTitle>
          <DialogDescription data-testid="purchase-dialog-description">
            Complete your purchase below
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Sweet Info */}
          <div className="flex gap-4">
            {sweet.image_url && (
              <img
                src={sweet.image_url}
                alt={sweet.name}
                className="w-20 h-20 rounded-lg object-cover"
                data-testid="purchase-dialog-image"
              />
            )}
            <div>
              <h4 className="font-semibold text-lg" data-testid="purchase-dialog-sweet-name">{sweet.name}</h4>
              <p className="text-sm text-[#6D5D5D]" data-testid="purchase-dialog-category">{sweet.category}</p>
              <p className="font-mono text-[#D81E5B] font-semibold" data-testid="purchase-dialog-price">${sweet.price.toFixed(2)} each</p>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-2">
            <Label htmlFor="quantity" data-testid="quantity-label">Quantity</Label>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1}
                className="rounded-full"
                data-testid="decrease-quantity-button"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={sweet.quantity}
                value={quantity}
                onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                className="text-center font-mono font-semibold w-24 bg-[#FDFBF7] border-[#2D2424]/10"
                data-testid="quantity-input"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={quantity >= sweet.quantity}
                className="rounded-full"
                data-testid="increase-quantity-button"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-[#6D5D5D]" data-testid="max-quantity-text">Maximum: {sweet.quantity} available</p>
          </div>

          {/* Total */}
          <div className="bg-[#FDFBF7] border border-[#2D2424]/5 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-[#6D5D5D]">Total Amount</span>
              <span className="text-2xl font-bold font-serif text-[#D81E5B]" data-testid="total-price">${total}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-testid="cancel-purchase-button"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePurchase}
              className="flex-1 bg-[#D81E5B] hover:bg-[#AD1849] text-white shadow-lg shadow-[#D81E5B]/20 transition-all hover:-translate-y-0.5 active:scale-95 rounded-full"
              data-testid="confirm-purchase-button"
            >
              Confirm Purchase
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
