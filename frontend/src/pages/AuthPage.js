import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { Candy } from 'lucide-react';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
        toast.success('Welcome back!');
      } else {
        await register(email, password, name);
        toast.success('Account created successfully!');
      }
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.detail || 'Authentication failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{
      background: 'linear-gradient(135deg, #FDFBF7 0%, #FFF5F7 100%)'
    }}>
      <Card className="w-full max-w-md shadow-[0_20px_40px_-15px_rgba(45,36,36,0.1)] border-[#2D2424]/5" data-testid="auth-card">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#D81E5B] to-[#F4A261] rounded-full flex items-center justify-center shadow-lg shadow-[#D81E5B]/20" data-testid="logo-container">
            <Candy className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-4xl font-bold tracking-tight" data-testid="auth-title">
            Sweet Shop
          </CardTitle>
          <CardDescription className="text-base" data-testid="auth-description">
            {isLogin ? 'Welcome back! Sign in to your account' : 'Create your account to get started'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" data-testid="auth-form">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" data-testid="name-label">Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                  className="bg-[#FDFBF7] border-[#2D2424]/10 focus:border-[#D81E5B] focus:ring-2 focus:ring-[#D81E5B]/20"
                  data-testid="name-input"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" data-testid="email-label">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-[#FDFBF7] border-[#2D2424]/10 focus:border-[#D81E5B] focus:ring-2 focus:ring-[#D81E5B]/20"
                data-testid="email-input"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" data-testid="password-label">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-[#FDFBF7] border-[#2D2424]/10 focus:border-[#D81E5B] focus:ring-2 focus:ring-[#D81E5B]/20"
                data-testid="password-input"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D81E5B] hover:bg-[#AD1849] text-white shadow-lg shadow-[#D81E5B]/20 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 rounded-full"
              data-testid="auth-submit-button"
            >
              {loading ? 'Loading...' : isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[#D81E5B] hover:text-[#AD1849] text-sm font-medium transition-colors"
              data-testid="toggle-auth-mode"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
