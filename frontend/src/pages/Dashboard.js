import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAllSweets, searchSweets, purchaseSweet } from '../api/sweets';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { LogOut, Search, ShoppingCart, Candy } from 'lucide-react';
import { SweetCard } from '../components/SweetCard';
import { PurchaseDialog } from '../components/PurchaseDialog';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sweets, setSweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedSweet, setSelectedSweet] = useState(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);

  const categories = ['all', 'Donuts', 'Cupcakes', 'Pastries', 'Muffins', 'Cookies'];

  useEffect(() => {
    loadSweets();
  }, []);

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

  const handleSearch = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (searchName) filters.name = searchName;
      if (categoryFilter !== 'all') filters.category = categoryFilter;
      const data = await searchSweets(filters);
      setSweets(data);
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (sweetId, quantity) => {
    try {
      await purchaseSweet(sweetId, quantity);
      toast.success('Purchase successful!');
      loadSweets();
      setShowPurchaseDialog(false);
    } catch (error) {
      const message = error.response?.data?.detail || 'Purchase failed';
      toast.error(message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7]" data-testid="dashboard-page">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#2D2424]/5 shadow-sm" data-testid="dashboard-header">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#D81E5B] to-[#F4A261] rounded-full flex items-center justify-center shadow-md" data-testid="header-logo">
              <Candy className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="dashboard-title">Sweet Shop</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[#6D5D5D]" data-testid="user-name">Hello, {user?.name}</span>
            {user?.is_admin && (
              <Button
                onClick={() => navigate('/admin')}
                variant="outline"
                className="border-[#D81E5B]/20 text-[#D81E5B] hover:bg-[#D81E5B]/5"
                data-testid="admin-panel-button"
              >
                Admin Panel
              </Button>
            )}
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="icon"
              className="hover:bg-[#2D2424]/5"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12" data-testid="dashboard-main">
        {/* Search & Filter */}
        <div className="mb-12 space-y-6" data-testid="search-filter-section">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-2" data-testid="welcome-heading">Our Sweet Collection</h2>
            <p className="text-[#6D5D5D] text-lg" data-testid="welcome-subheading">Discover delicious treats from our artisan collection</p>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9E8E8E]" />
              <Input
                placeholder="Search by name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 bg-white border-[#2D2424]/10 focus:border-[#D81E5B] focus:ring-2 focus:ring-[#D81E5B]/20"
                data-testid="search-input"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48 bg-white border-[#2D2424]/10" data-testid="category-filter">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat} data-testid={`category-${cat}`}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleSearch}
              className="bg-[#D81E5B] hover:bg-[#AD1849] text-white shadow-lg shadow-[#D81E5B]/20 transition-all hover:-translate-y-0.5 active:scale-95 rounded-full"
              data-testid="search-button"
            >
              Search
            </Button>
          </div>
        </div>

        {/* Sweets Grid */}
        {loading ? (
          <div className="text-center py-20" data-testid="loading-state">
            <div className="inline-block w-12 h-12 border-4 border-[#D81E5B]/20 border-t-[#D81E5B] rounded-full animate-spin"></div>
          </div>
        ) : sweets.length === 0 ? (
          <div className="text-center py-20" data-testid="empty-state">
            <Candy className="w-16 h-16 mx-auto text-[#9E8E8E] mb-4" />
            <p className="text-xl text-[#6D5D5D]">No sweets found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="sweets-grid">
            {sweets.map((sweet) => (
              <SweetCard
                key={sweet.id}
                sweet={sweet}
                onPurchase={() => {
                  setSelectedSweet(sweet);
                  setShowPurchaseDialog(true);
                }}
              />
            ))}
          </div>
        )}
      </main>

      <PurchaseDialog
        open={showPurchaseDialog}
        onOpenChange={setShowPurchaseDialog}
        sweet={selectedSweet}
        onPurchase={handlePurchase}
      />
    </div>
  );
};
