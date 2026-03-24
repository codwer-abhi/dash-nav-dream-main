import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { iconMap } from "./iconmap";
import { useAuth } from "./authcontext";
import "../styles/AppSidebar.css";
import { ChevronRight, ChevronDown } from "lucide-react";
import API_URL from "../utils/apiUrl.jsx";
export default function AppSidebar() {
  const { auth } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openMain, setOpenMain] = useState(null);
  const [openGroup, setOpenGroup] = useState(null);

  const fetchSidebar = async () => {
    try {
      const res = await fetch(`http://localhost:4000/menu`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      setMenuItems(data || []);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) fetchSidebar();
  }, [auth.isAuthenticated]);

  if (loading) return <div>Loading menu...</div>;

  return (
    <aside className="sidebar">
      {/* ===== HEADER ===== */}
      <div className="sidebar-header">
        <span className="company-name">Axis IT Solution</span>
      </div>

      {/* ===== MENU ===== */}
      {menuItems.map((item) => {
        const Icon = iconMap[item.icon];
        const isMainOpen = openMain === item.title;

        return (
          <div key={item.title}>
            {/* MAIN TITLE */}
            <div
              className={`sidebar-title ${isMainOpen ? "open" : ""}`}
              onClick={() =>
                setOpenMain(isMainOpen ? null : item.title)
              }
            >
              <div className="title-left">
                {Icon && <Icon size={16} />}
                <span>{item.title}</span>
              </div>

              {isMainOpen ? (
                <ChevronDown size={16} className="arrow" />
              ) : (
                <ChevronRight size={16} className="arrow" />
              )}
            </div>

            {/* MAIN MENU */}
            <div className={`main-menu ${isMainOpen ? "show" : ""}`}>
              {item.items &&
                item.items.map((sub) => (
                  <NavLink key={sub.url} to={sub.url}>
                    {sub.title}
                  </NavLink>
                ))}

              {item.subMenu &&
                item.subMenu.map((group) => {
                  const isOpen = openGroup === group.title;

                  return (
                    <div key={group.title}>
                      <div
                        className={`sidebar-subtitle ${
                          isOpen ? "open" : ""
                        }`}
                        onClick={() =>
                          setOpenGroup(isOpen ? null : group.title)
                        }
                      >
                        <span>{group.title}</span>
                        {isOpen ? (
                          <ChevronDown size={14} />
                        ) : (
                          <ChevronRight size={14} />
                        )}
                      </div>

                      <div
                        className={`submenu ${
                          isOpen ? "show" : ""
                        }`}
                      >
                        {group.children.map((child) => (
                          <NavLink key={child.url} to={child.url}>
                            {child.title}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        );
      })}
    </aside>
  );
}
