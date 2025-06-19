import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/use-auth';
import { ChartLine, Mail, Lock, User, AlertCircle } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const { register, isRegistering, registerError, user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to Dashboard if user is authenticated
  useEffect(() => {
    if (user) {
      setLocation('/');
    }
  }, [user, setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-bright-mint mb-6">
            <ChartLine className="w-8 h-8 text-navy" />
          </div>
          <h1 className="text-3xl font-bold text-vibrant-pink mb-2">Join TrndX</h1>
          <p className="text-gray-400 dark:text-gray-400 light:text-gray-600">Create your trend analysis account</p>
        </div>

        {/* Register Form */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-center text-navy dark:text-white light:text-navy">Create Account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {registerError && (
                <Alert className="border-red-500/50 bg-red-500/10">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <AlertDescription className="text-red-300">
                    {registerError.message || 'Registration failed. Please try again.'}
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-navy">First Name</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-navy">Last Name</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-navy">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="username"
                    name="username"
                    placeholder="Enter your username"
                    value={formData.username}
                    onChange={handleChange}
                    className="pl-10 bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-navy">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10 bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-navy">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 bg-bright-mint/20 border-bright-mint/40 text-navy placeholder:text-gray-500 focus:border-bright-mint focus:bg-bright-mint/30 transition-all"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-vibrant-pink to-bright-mint text-white font-semibold hover:opacity-90 transition-all shadow-lg"
                disabled={isRegistering}
              >
                {isRegistering ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link href="/">
                  <Button variant="link" className="text-bright-mint hover:text-cyan-500 p-0">
                    Sign in here
                  </Button>
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
