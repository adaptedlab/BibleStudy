import { Button } from "@/components/ui/button";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function NotificationToggle() {
  const { isSupported, isSubscribed, isLoading, subscribe, unsubscribe } = usePushNotifications();
  const { toast } = useToast();

  if (!isSupported) {
    return null;
  }

  const handleToggle = async () => {
    if (isSubscribed) {
      const success = await unsubscribe();
      if (success) {
        toast({
          title: "Notifications disabled",
          description: "You won't receive push notifications for new content.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to disable notifications. Please try again.",
          variant: "destructive",
        });
      }
    } else {
      const result = await subscribe();
      
      if (result.success) {
        toast({
          title: "Notifications enabled!",
          description: "You'll receive notifications when new content is posted.",
        });
      } else {
        // Show specific error messages based on error type
        let title = "Error enabling notifications";
        let description = "Something went wrong. Please try again.";
        
        switch (result.error) {
          case 'permission_denied':
            title = "Permission denied";
            description = "Please enable notifications in your browser settings to receive updates.";
            break;
          case 'not_supported':
            title = "Not supported";
            description = "Push notifications are not supported in your browser.";
            break;
          case 'vapid_key_missing':
            title = "Configuration error";
            description = "Push notifications are not properly configured. Please contact support.";
            break;
          case 'subscription_failed':
            title = "Subscription failed";
            description = "Failed to subscribe to notifications. Check your browser console for details.";
            break;
        }
        
        toast({
          title,
          description,
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleToggle}
          disabled={isLoading}
          data-testid="button-notifications-toggle"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isSubscribed ? (
            <Bell className="h-5 w-5 fill-current" />
          ) : (
            <BellOff className="h-5 w-5" />
          )}
          <span className="sr-only">
            {isSubscribed ? "Disable notifications" : "Enable notifications"}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{isSubscribed ? "Notifications enabled" : "Enable notifications"}</p>
      </TooltipContent>
    </Tooltip>
  );
}
