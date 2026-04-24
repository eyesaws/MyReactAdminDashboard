import { useState, useEffect } from 'react';
import { Card, Input, Textarea, Button, Badge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LogOut, Shield, Mail, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  
  // Локальные состояния для полей ввода
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Обновляем поля, если данные пользователя загрузились позже
  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio || '');
    }
  }, [user]);

  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = 'Name must be at least 2 characters';
    if (bio.length > 280) er.bio = 'Bio must be under 280 characters';
    setErrors(er);
    
    if (Object.keys(er).length) return;

    setIsSaving(true);
    try {
      await updateProfile({ 
        name: name.trim(), 
        bio: bio.trim() 
      });
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const onLogout = async () => {
    await logout();
    toast.info('You have been signed out');
    nav('/login', { replace: true });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Profile</h1>
        <p className="text-sm text-[var(--color-muted)] mt-1">Manage your account information.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1 text-center">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-accent-2)] grid place-items-center text-white text-3xl font-bold mb-3">
            {user.name[0]?.toUpperCase()}
          </div>
          <div className="text-lg font-semibold text-[var(--color-text)]">{user.name}</div>
          <div className="text-sm text-[var(--color-muted)] flex items-center justify-center gap-1.5 mt-1">
            <Mail size={12} /> {user.email}
          </div>
          <div className="mt-3 flex justify-center">
            <Badge color={user.role === 'admin' ? 'brand' : 'muted'}>
              <Shield size={10} /> {user.role}
            </Badge>
          </div>
          <Button variant="outline" className="w-full mt-5" onClick={onLogout}>
            <LogOut size={14} /> Sign out
          </Button>
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-[var(--color-text)] mb-4 flex items-center gap-2">
            <UserIcon size={14} /> Edit profile
          </h3>
          <form onSubmit={save} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="Full name" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                error={errors.name} 
              />
              <Input label="Email" value={user.email} disabled />
            </div>
            <Textarea
              label={`Bio (${bio.length}/280)`}
              value={bio}
              onChange={e => setBio(e.target.value)}
              error={errors.bio}
              placeholder="Tell us a bit about yourself..."
            />
            <div className="flex justify-end">
              <Button type="submit" loading={isSaving}>
                {isSaving ? 'Saving...' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}