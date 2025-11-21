import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/use-auth';
import { ChartLine, Mail, Lock, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoggingIn, loginError } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-bright-mint mb-6">
            <ChartLine className="w-8 h-8 text-navy" />
          </div>
          <h1 className="text-3xl font-bold text-vibrant-pink mb-2">Welcome to TrndX</h1>
          <p className="text-gray-400 dark:text-gray-400 light:text-gray-600">Sign in to your trend analysis platform</p>
        </div>

        {/* Login Form */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-center text-navy dark:text-white light:text-navy">Sign In</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {loginError && (
                <Alert className="border-red-500/50 bg-red-500/10">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <AlertDescription className="text-red-300">
                    {loginError.message || 'Login failed. Please try again.'}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-navy">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-navy">Password</Label>
                  <Link href="/forgot-password">
                    <Button 
                      variant="link" 
                      className="p-0 h-auto text-xs text-vibrant-pink hover:text-vibrant-pink/80"
                      data-testid="link-forgot-password"
                      type="button"
                    >
                      Forgot password?
                    </Button>
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-vibrant-pink to-bright-mint text-white font-semibold hover:opacity-90 transition-all shadow-lg"
                disabled={isLoggingIn}
                data-testid="button-sign-in"
              >
                {isLoggingIn ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-[#000000]">
                Don't have an account?{' '}
                <Link href="/register">
                  <Button variant="link" className="hover:text-cyan-500 p-0 text-[#1ebaaf]">
                    Sign up here
                  </Button>
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="glass-card rounded-lg p-4">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center mx-auto mb-2">
              <ChartLine className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-xs text-gray-400">Track Trends</p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center mx-auto mb-2">
              <span className="text-xs text-purple-400">📊</span>
            </div>
            <p className="text-xs text-gray-400">Analytics</p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center mx-auto mb-2">
              <span className="text-xs text-green-400">🔍</span>
            </div>
            <p className="text-xs text-gray-400">Insights</p>
          </div>
        </div>
      </div>
    </div>
  );
}
