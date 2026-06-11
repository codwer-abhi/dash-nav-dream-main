import { useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "./AppSidebar";
import { Menu, User, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "./authcontext";
import "../styles/dashboardtop.css"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import API_URL from "../utils/apiUrl.jsx";
export function DashboardLayout({ children }) {
  const { auth } = useAuth();
  const [user, setUser] = useState(null);

  // 🔥 FETCH LOGGED-IN USER
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`${API_URL}/user/logedin`, {
          headers: {
            Authorization: auth.token, // ⚠️ same as your other APIs
          },
        });

        const data = await res.json();
        console.log("fetched data",data);
        
        if (res.ok) {
          setUser(data.data);
        } else {
          console.log(data.message);
        }
      } catch (error) {
        console.log("USER FETCH ERROR:", error);
      }
    };

    if (auth.token) fetchUser();
  }, [auth.token]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />

        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b border-border bg-card flex items-center px-6 justify-between">
            
            {/* LEFT */}
            <div className="flex items-center gap-4">
              <SidebarTrigger>
                <Menu className="h-5 w-5" />
              </SidebarTrigger>
              <h1 className="text-xl font-semibold text-foreground">
  AXIS IT SOLUTION {user?.hotelCode || "Loading..."}
</h1>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                    {user?.name?.charAt(0) || "A"}
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>{user?.name || "Loading..."}</span>
                  </DropdownMenuItem>

                  {/* Optional extra info */}
                  <DropdownMenuItem>
                    <span>{user?.username || user?.email}</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <NavLink to="/Logout">Logout</NavLink>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}