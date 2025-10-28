'use client';

import React, { useState } from 'react';

interface SocialShareProps {
  eventTitle: string;
  eventUrl: string;
  eventDescription: string;
  eventDate: string;
  eventVenue: string;
}

export default function SocialShare({ 
  eventTitle, 
  eventUrl, 
  eventDescription, 
  eventDate, 
  eventVenue 
}: SocialShareProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [shareCount, setShareCount] = useState(0);

  const shareText = `Check out this punk show: ${eventTitle} at ${eventVenue} on ${eventDate}`;
  const encodedUrl = encodeURIComponent(eventUrl);
  const encodedText = encodeURIComponent(shareText);

  const handleShare = async (platform: string) => {
    setIsSharing(true);
    
    try {
      let shareUrl = '';
      
      switch (platform) {
        case 'facebook':
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
          break;
        case 'twitter':
          shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
          break;
        case 'instagram':
          // Instagram doesn't have a direct web share API, so we'll copy to clipboard
          await navigator.clipboard.writeText(`${shareText} ${eventUrl}`);
          alert('Event details copied to clipboard! You can paste this in your Instagram story or post.');
          setShareCount(prev => prev + 1);
          return;
        case 'whatsapp':
          shareUrl = `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
          break;
        case 'telegram':
          shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
          break;
        case 'reddit':
          shareUrl = `https://reddit.com/submit?url=${encodedUrl}&title=${encodeURIComponent(eventTitle)}`;
          break;
        default:
          return;
      }

      // Open share URL in new window
      window.open(shareUrl, '_blank', 'width=600,height=400');
      
      // Track share (mock)
      setShareCount(prev => prev + 1);
      
      // Send share analytics to backend (mock)
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/share`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            event_id: 1, // This would be passed as a prop in real implementation
            platform: platform,
            url: eventUrl
          }),
          credentials: 'include'
        });
      } catch (error) {
        console.log('Failed to track share:', error);
      }
      
    } catch (error) {
      console.error('Share failed:', error);
    } finally {
      setIsSharing(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      alert('Event link copied to clipboard!');
      setShareCount(prev => prev + 1);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  return (
    <div className="punk-card">
      <h3 className="text-punk-yellow font-bold mb-4">Share This Event</h3>
      
      <div className="space-y-3">
        <p className="text-gray-300 text-sm">
          Help spread the word about this show!
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleShare('facebook')}
            disabled={isSharing}
            className="flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <span className="text-sm font-bold">Facebook</span>
          </button>
          
          <button
            onClick={() => handleShare('twitter')}
            disabled={isSharing}
            className="flex items-center justify-center px-3 py-2 bg-blue-400 text-white rounded hover:bg-blue-500 transition-colors disabled:opacity-50"
          >
            <span className="text-sm font-bold">Twitter</span>
          </button>
          
          <button
            onClick={() => handleShare('instagram')}
            disabled={isSharing}
            className="flex items-center justify-center px-3 py-2 bg-pink-600 text-white rounded hover:bg-pink-700 transition-colors disabled:opacity-50"
          >
            <span className="text-sm font-bold">Instagram</span>
          </button>
          
          <button
            onClick={() => handleShare('whatsapp')}
            disabled={isSharing}
            className="flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <span className="text-sm font-bold">WhatsApp</span>
          </button>
          
          <button
            onClick={() => handleShare('telegram')}
            disabled={isSharing}
            className="flex items-center justify-center px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            <span className="text-sm font-bold">Telegram</span>
          </button>
          
          <button
            onClick={() => handleShare('reddit')}
            disabled={isSharing}
            className="flex items-center justify-center px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            <span className="text-sm font-bold">Reddit</span>
          </button>
        </div>

        <div className="pt-3 border-t border-gray-700">
          <button
            onClick={copyLink}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
          >
            <span className="text-sm font-bold">Copy Event Link</span>
          </button>
        </div>

        {shareCount > 0 && (
          <div className="text-center">
            <p className="text-punk-neon text-sm">
              Thanks for sharing! ({shareCount} share{shareCount !== 1 ? 's' : ''})
            </p>
          </div>
        )}

        {isSharing && (
          <div className="text-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-punk-neon mx-auto"></div>
            <p className="text-punk-pink text-xs mt-1">Opening share...</p>
          </div>
        )}
      </div>
    </div>
  );
}
