import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Crown, Sparkles, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signIn, signUp, loading: authLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  
  const redirectPath = (location.state as any)?.from || '/account';
  const appliedCoupons = (location.state as any)?.appliedCoupons;
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user && !authLoading) {
      if (appliedCoupons) {
        navigate(redirectPath, { state: { appliedCoupons } });
      } else {
        navigate(redirectPath);
      }
    }
  }, [user, authLoading, navigate, redirectPath, appliedCoupons]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError(null);

    try {
      const { error } = await signIn(loginData.email, loginData.password);

      if (error) {
        const errorMessage = error.message === 'Invalid login credentials' 
          ? 'Invalid email or password. Please check your credentials and try again.'
          : error.message || 'Failed to sign in';
        setLoginError(errorMessage);
        toast.error(errorMessage);
      } else {
        toast.success('Welcome back!');
        if (appliedCoupons) {
          navigate(redirectPath, { state: { appliedCoupons } });
        } else {
          navigate(redirectPath);
        }
      }
    } catch (error) {
      const errorMessage = 'An unexpected error occurred. Please try again.';
      setLoginError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (registerData.password !== registerData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (registerData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const fullName = `${registerData.firstName} ${registerData.lastName}`;
      const { error } = await signUp(registerData.email, registerData.password, fullName);

      if (error) {
        toast.error(error.message || 'Failed to create account');
      } else {
        toast.success('Account created successfully! Please check your email for verification.');
        if (appliedCoupons) {
          navigate(redirectPath, { state: { appliedCoupons } });
        } else {
          navigate(redirectPath);
        }
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Luxury Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy-primary via-navy-secondary to-navy-primary">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(218,165,32,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(218,165,32,0.08),transparent_50%)]" />
      </div>

      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Premium Header */}
          <div className="text-center mb-8 space-y-4">
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gold-primary/20 blur-2xl rounded-full" />
                <Crown className="w-16 h-16 text-gold-primary relative animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-display font-bold text-white">
                Tawakkal Watches
              </h1>
              <p className="text-white/70 text-sm flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-accent" />
                Welcome to Luxury Timepieces
                <Sparkles className="w-4 h-4 text-gold-accent" />
              </p>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center gap-6 text-xs text-white/60 pt-2">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-gold-accent" />
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-1">
                <Crown className="w-3 h-3 text-gold-accent" />
                <span>Premium</span>
              </div>
              <div className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-gold-accent" />
                <span>Authentic</span>
              </div>
            </div>
          </div>

          {/* Auth Card */}
          <div className="relative group">
            {/* Card Glow Effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-gold-primary via-gold-accent to-gold-primary rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-500" />
            
            <div className="relative bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gold-accent/20 overflow-hidden">
              {/* Top Accent Line */}
              <div className="h-1 bg-gradient-to-r from-transparent via-gold-primary to-transparent" />
              
              <div className="p-8">
                <Tabs defaultValue="login" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-navy-primary/5">
                    <TabsTrigger 
                      value="login"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gold-primary data-[state=active]:to-gold-secondary data-[state=active]:text-white"
                    >
                      Sign In
                    </TabsTrigger>
                    <TabsTrigger 
                      value="register"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gold-primary data-[state=active]:to-gold-secondary data-[state=active]:text-white"
                    >
                      Create Account
                    </TabsTrigger>
                  </TabsList>
              
                  <TabsContent value="login" className="space-y-5 mt-6">
                    <form onSubmit={handleLogin} className="space-y-4">
                      {loginError && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                          <p className="text-sm text-red-600">{loginError}</p>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium text-navy-primary">
                          Email
                        </Label>
                        <Input 
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20"
                          value={loginData.email}
                          onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                          required
                          disabled={loading}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-sm font-medium text-navy-primary">
                          Password
                        </Label>
                        <div className="relative">
                          <Input 
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20 pr-10"
                            value={loginData.password}
                            onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                            required
                            disabled={loading}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </div>
                      
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-gold-primary to-gold-secondary hover:from-gold-secondary hover:to-gold-primary text-white font-semibold shadow-lg shadow-gold-primary/30 transition-all duration-300" 
                        disabled={loading}
                      >
                        {loading ? 'Signing in...' : 'Sign In'}
                      </Button>
                    </form>
                  </TabsContent>
              
                  <TabsContent value="register" className="space-y-5 mt-6">
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label htmlFor="firstName" className="text-sm font-medium text-navy-primary">
                            First Name
                          </Label>
                          <Input 
                            id="firstName"
                            placeholder="John"
                            className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20"
                            value={registerData.firstName}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, firstName: e.target.value }))}
                            required
                            disabled={loading}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName" className="text-sm font-medium text-navy-primary">
                            Last Name
                          </Label>
                          <Input 
                            id="lastName"
                            placeholder="Doe"
                            className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20"
                            value={registerData.lastName}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, lastName: e.target.value }))}
                            required
                            disabled={loading}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="registerEmail" className="text-sm font-medium text-navy-primary">
                          Email
                        </Label>
                        <Input 
                          id="registerEmail"
                          type="email"
                          placeholder="you@example.com"
                          className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20"
                          value={registerData.email}
                          onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                          required
                          disabled={loading}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="registerPassword" className="text-sm font-medium text-navy-primary">
                          Password
                        </Label>
                        <div className="relative">
                          <Input 
                            id="registerPassword"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20 pr-10"
                            value={registerData.password}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                            required
                            disabled={loading}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className="text-sm font-medium text-navy-primary">
                          Confirm Password
                        </Label>
                        <Input 
                          id="confirmPassword"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="bg-white/50 border-gold-accent/20 focus:border-gold-primary focus:ring-gold-primary/20"
                          value={registerData.confirmPassword}
                          onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          required
                          disabled={loading}
                        />
                      </div>
                      
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-gold-primary to-gold-secondary hover:from-gold-secondary hover:to-gold-primary text-white font-semibold shadow-lg shadow-gold-primary/30 transition-all duration-300" 
                        disabled={loading}
                      >
                        {loading ? 'Creating account...' : 'Create Account'}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;