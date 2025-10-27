import { Link, useLocation } from "react-router-dom";
import { Home, Package, BarChart3, Settings, Presentation } from "lucide-react";
import pimberlyIcon from "@/assets/pimberly-icon.ico";

export function Navigation() {
  const location = useLocation();
  
  const links = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/presentation", icon: Presentation, label: "Presentation" },
    { to: "/products", icon: Package, label: "Products" },
    { to: "/reports", icon: BarChart3, label: "Reports" },
    { to: "/admin", icon: Settings, label: "Admin" },
  ];
  
  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3">
            <img src={pimberlyIcon} alt="Pimberly" className="h-6 w-6" />
            <span className="font-heading font-bold text-xl gradient-text">
              PIMBERLY DPP
            </span>
          </Link>
          
          <div className="flex items-center space-x-1">
            {links.map(({ to, icon: Icon, label }) => {
              const isActive = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
