"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminNavItems = [
  { label: "Dashboard", href: "/admin", icon: "📊" },
  { label: "Products", href: "/admin/products", icon: "📦" },
  { label: "Orders", href: "/admin/orders", icon: "🛒" },
  { label: "Customers", href: "/admin/customers", icon: "👥" },
  { label: "Content", href: "/admin/content", icon: "📝" },
  { label: "Settings", href: "/admin/settings", icon: "⚙️" },
];

const contentNavItems = [
  { label: "Hero", href: "/admin/content/hero" },
  { label: "About Page", href: "/admin/content/about" },
  { label: "FAQs", href: "/admin/content/faqs" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isContentSection = pathname?.startsWith("/admin/content");

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4 border-b border-gray-200">
            <Link href="/admin" className="text-xl font-bold text-brand-primary">
              Admin
            </Link>
          </div>
          <nav className="p-4">
            <ul className="space-y-1">
              {adminNavItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      pathname === item.href
                        ? "bg-brand-muted text-brand-primary font-medium"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {isContentSection && (
            <div className="p-4 border-t border-gray-200">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Content
              </h3>
              <ul className="space-y-1">
                {contentNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                        pathname === item.href
                          ? "bg-brand-muted text-brand-primary font-medium"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
