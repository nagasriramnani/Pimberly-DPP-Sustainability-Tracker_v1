import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: 'Valid' | 'Invalid' | 'Pending';
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = 
    status === 'Valid' ? 'default' :
    status === 'Invalid' ? 'destructive' :
    'secondary';
  
  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
}
