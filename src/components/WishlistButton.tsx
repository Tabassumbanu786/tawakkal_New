import React, { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface WishlistButtonProps {
  productId: string;
  productName?: string;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'ghost' | 'outline' | 'default';
  className?: string;
  showLabel?: boolean;
}

export const WishlistButton: React.FC<WishlistButtonProps> = ({
  productId,
  productName = 'Product',
  size = 'sm',
  variant = 'ghost',
  className = '',
  showLabel = false,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isInWishlist, addToWishlist, removeFromWishlist, isAddingToWishlist, isRemovingFromWishlist } = useWishlist();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  
  const inWishlist = isInWishlist(productId);
  const isLoading = isAddingToWishlist || isRemovingFromWishlist;

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Prevent multiple rapid clicks
    if (isLoading) return;

    // Check if user is logged in
    if (!user) {
      setPendingProductId(productId);
      setShowLoginDialog(true);
      return;
    }

    try {
      if (inWishlist) {
        await removeFromWishlist.mutateAsync(productId);
        toast.success(`Removed from wishlist`);
      } else {
        await addToWishlist.mutateAsync(productId);
        toast.success(`Added to wishlist`);
      }
    } catch (error: any) {
      console.error('Error toggling wishlist:', error);
      if (error?.message?.includes('duplicate')) {
        toast.error('Item already in wishlist');
      } else {
        toast.error('Could not update wishlist. Try again.');
      }
    }
  };

  const handleSignIn = () => {
    setShowLoginDialog(false);
    navigate('/login', { state: { from: window.location.pathname, addToWishlist: pendingProductId } });
  };

  return (
    <>
      <Button
        size={size}
        variant={variant}
        className={className}
        onClick={handleToggle}
        disabled={isLoading}
        aria-label={
          isLoading 
            ? 'Processing wishlist request'
            : inWishlist 
            ? `Remove ${productName} from wishlist`
            : `Add ${productName} to wishlist`
        }
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Heart
            className={`w-4 h-4 transition-colors duration-200 ${
              inWishlist ? 'fill-[#ef4444] text-[#ef4444]' : ''
            }`}
            aria-hidden="true"
          />
        )}
        {showLabel && <span className="ml-2">{inWishlist ? 'In Wishlist' : 'Add to Wishlist'}</span>}
      </Button>

      <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent className="bg-white border-gold-accent/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-gray-900">Sign in to save items</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Please sign in to save items to your wishlist. You'll be able to view and manage your favorite items
              anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-gray-600">Continue as Guest</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSignIn}
              className="bg-gold-accent hover:bg-gold-accent/90 text-white"
            >
              Sign In
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
