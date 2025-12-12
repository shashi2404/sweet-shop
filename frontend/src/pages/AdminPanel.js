import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAllSweets, createSweet, updateSweet, deleteSweet, restockSweet } from '../api/sweets';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Edit, Trash2, Package, Candy } from 'lucide-react';

export const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sweets, setSweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRestockDialog, setShowRestockDialog] = useState(false);
  const [selectedSweet, setSelectedSweet] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    description: '',
    image_url: ''
  });
  const [restockQuantity, setRestockQuantity] = useState('');

  useEffect(() => {
    if (!user?.is_admin) {
      navigate('/dashboard');
      return;
    }
    loadSweets();
  }, [user]);

  const loadSweets = async () => {
    try {
      const data = await getAllSweets();
      setSweets(data);
    } catch (error) {
      toast.error('Failed to load sweets');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (sweet = null) => {
    if (sweet) {
      setSelectedSweet(sweet);
      setFormData({
        name: sweet.name,
        category: sweet.category,
        price: sweet.price.toString(),
        quantity: sweet.quantity.toString(),
        description: sweet.description || '',
        image_url: sweet.image_url || ''
      });
    } else {
      setSelectedSweet(null);
      setFormData({
        name: '',
        category: '',
        price: '',
        quantity: '',
        description: '',
        image_url: ''
      });
    }
    setShowDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        description: formData.description || null,
        image_url: formData.image_url || null
      };

      if (selectedSweet) {
        await updateSweet(selectedSweet.id, data);
        toast.success('Sweet updated successfully');
      } else {
        await createSweet(data);
        toast.success('Sweet created successfully');
      }
      loadSweets();
      setShowDialog(false);
    } catch (error) {
      const message = error.response?.data?.detail || 'Operation failed';
      toast.error(message);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteSweet(selectedSweet.id);
      toast.success('Sweet deleted successfully');
      loadSweets();
      setShowDeleteDialog(false);
    } catch (error) {
      toast.error('Failed to delete sweet');
    }
  };

  const handleRestock = async () => {
    try {
      await restockSweet(selectedSweet.id, parseInt(restockQuantity));
      toast.success('Sweet restocked successfully');
      loadSweets();
      setShowRestockDialog(false);
      setRestockQuantity('');
    } catch (error) {
      toast.error('Failed to restock sweet');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7]" data-testid="admin-panel">
      {/* Header */}
      <header className="bg-[#1A1A1A] text-white" data-testid="admin-header">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => navigate('/dashboard')}
                variant="ghost"
                className="text-white hover:bg-white/10"
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Shop
              </Button>
              <div className="h-8 w-px bg-white/20"></div>
              <h1 className="text-2xl font-bold" data-testid="admin-title">Admin Control Panel</h1>
            </div>
            <Button
              onClick={() => handleOpenDialog()}
              className="bg-[#D81E5B] hover:bg-[#AD1849] text-white shadow-lg transition-all hover:-translate-y-0.5 active:scale-95 rounded-full"
              data-testid="add-sweet-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Sweet
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8" data-testid="admin-main">
        {loading ? (
          <div className="text-center py-20" data-testid="admin-loading">
            <div className="inline-block w-12 h-12 border-4 border-[#D81E5B]/20 border-t-[#D81E5B] rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4" data-testid="admin-sweets-list">
            {sweets.map((sweet) => (
              <div
                key={sweet.id}
                className="bg-white border border-[#2D2424]/5 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
                data-testid={`sweet-row-${sweet.id}`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-1">
                    {sweet.image_url ? (
                      <img src={sweet.image_url} alt={sweet.name} className="w-16 h-16 rounded-lg object-cover" data-testid={`sweet-image-${sweet.id}`} />
                    ) : (
                      <div className="w-16 h-16 bg-gradient-to-br from-[#D81E5B]/20 to-[#F4A261]/20 rounded-lg flex items-center justify-center">
                        <Candy className="w-8 h-8 text-[#D81E5B]" />
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-3">
                    <h3 className="font-semibold text-lg" data-testid={`sweet-name-${sweet.id}`}>{sweet.name}</h3>
                    <p className="text-sm text-[#6D5D5D]" data-testid={`sweet-category-${sweet.id}`}>{sweet.category}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-[#9E8E8E]">Price</p>
                    <p className="font-mono font-semibold text-lg" data-testid={`sweet-price-${sweet.id}`}>${sweet.price.toFixed(2)}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-[#9E8E8E]">Stock</p>
                    <p className={`font-mono font-semibold text-lg ${sweet.quantity === 0 ? 'text-[#E53935]' : 'text-[#8BC34A]'}`} data-testid={`sweet-stock-${sweet.id}`}>
                      {sweet.quantity}
                    </p>
                  </div>
                  <div className="md:col-span-4 flex gap-2 justify-end">
                    <Button
                      onClick={() => {
                        setSelectedSweet(sweet);
                        setShowRestockDialog(true);
                      }}
                      variant="outline"
                      size="sm"
                      className="border-[#8BC34A]/30 text-[#8BC34A] hover:bg-[#8BC34A]/5"
                      data-testid={`restock-button-${sweet.id}`}
                    >
                      <Package className="w-4 h-4 mr-1" />
                      Restock
                    </Button>
                    <Button
                      onClick={() => handleOpenDialog(sweet)}
                      variant="outline"
                      size="sm"
                      className="border-[#D81E5B]/20 text-[#D81E5B] hover:bg-[#D81E5B]/5"
                      data-testid={`edit-button-${sweet.id}`}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedSweet(sweet);
                        setShowDeleteDialog(true);
                      }}
                      variant="outline"
                      size="sm"
                      className="border-[#E53935]/20 text-[#E53935] hover:bg-[#E53935]/5"
                      data-testid={`delete-button-${sweet.id}`}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl" data-testid="sweet-dialog">
          <DialogHeader>
            <DialogTitle data-testid="dialog-title">{selectedSweet ? 'Edit Sweet' : 'Add New Sweet'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4" data-testid="sweet-form">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="bg-[#FDFBF7] border-[#2D2424]/10"
                  data-testid="sweet-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  className="bg-[#FDFBF7] border-[#2D2424]/10"
                  data-testid="sweet-category-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  className="bg-[#FDFBF7] border-[#2D2424]/10"
                  data-testid="sweet-price-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                  className="bg-[#FDFBF7] border-[#2D2424]/10"
                  data-testid="sweet-quantity-input"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-[#FDFBF7] border-[#2D2424]/10"
                data-testid="sweet-description-input"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image_url">Image URL</Label>
              <Input
                id="image_url"
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="bg-[#FDFBF7] border-[#2D2424]/10"
                data-testid="sweet-image-input"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} data-testid="cancel-button">
                Cancel
              </Button>
              <Button type="submit" className="bg-[#D81E5B] hover:bg-[#AD1849] text-white rounded-full" data-testid="save-button">
                {selectedSweet ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent data-testid="delete-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle data-testid="delete-dialog-title">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription data-testid="delete-dialog-description">
              This will permanently delete "{selectedSweet?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="delete-cancel-button">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-[#E53935] hover:bg-[#C62828] text-white" data-testid="delete-confirm-button">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Restock Dialog */}
      <Dialog open={showRestockDialog} onOpenChange={setShowRestockDialog}>
        <DialogContent data-testid="restock-dialog">
          <DialogHeader>
            <DialogTitle data-testid="restock-dialog-title">Restock {selectedSweet?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="restock-quantity">Quantity to Add</Label>
              <Input
                id="restock-quantity"
                type="number"
                min="1"
                value={restockQuantity}
                onChange={(e) => setRestockQuantity(e.target.value)}
                className="bg-[#FDFBF7] border-[#2D2424]/10"
                data-testid="restock-quantity-input"
              />
              <p className="text-sm text-[#6D5D5D]">Current stock: {selectedSweet?.quantity}</p>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowRestockDialog(false)} data-testid="restock-cancel-button">
                Cancel
              </Button>
              <Button
                onClick={handleRestock}
                className="bg-[#8BC34A] hover:bg-[#7CB342] text-white rounded-full"
                disabled={!restockQuantity || parseInt(restockQuantity) < 1}
                data-testid="restock-confirm-button"
              >
                Restock
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
