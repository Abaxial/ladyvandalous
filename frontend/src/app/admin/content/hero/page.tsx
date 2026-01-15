"use client";

import { useState, useEffect } from "react";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import PreviewFrame from "@/components/admin/PreviewFrame";

interface HeroContent {
  id: number;
  headline: string;
  subheadline: string;
  cta_text: string;
  cta_link: string;
  background_image: string | null;
  is_active: boolean;
  scheduled_publish_at: string | null;
}

export default function HeroEditorPage() {
  const [content, setContent] = useState<HeroContent>({
    id: 0,
    headline: "Shop with Joy",
    subheadline: "Discover whimsical products and delightful treasures",
    cta_text: "Start Exploring",
    cta_link: "/products",
    background_image: null,
    is_active: true,
    scheduled_publish_at: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/v1/content/hero");
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error("Failed to fetch hero content:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const response = await fetch("/api/v1/content/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (response.ok) {
        setLastSaved(new Date());
      }
    } catch (error) {
      console.error("Failed to save hero content:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setIsSaving(true);
      const response = await fetch("/api/v1/content/hero/publish", {
        method: "POST",
      });
      if (response.ok) {
        setLastSaved(new Date());
        fetchContent();
      }
    } catch (error) {
      console.error("Failed to publish hero content:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const previewContent = (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-muted/20 to-white py-20 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-muted/50 px-4 py-2 rounded-full text-brand-primary text-sm font-medium mb-8 animate-fade-in">
          <span className="animate-bounce">✨</span>
          <span>Welcome to the funkiest shop in town</span>
        </div>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-brand-text mb-6 animate-slide-up">
          {content.headline || "Shop with Joy"}
        </h1>
        <p className="text-xl text-brand-text-muted max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          {content.subheadline || "Discover whimsical products, hand-picked treasures, and a shopping experience that will make you smile."}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <span className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2">
            <span>{content.cta_text || "Start Exploring"}</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </span>
        </div>
      </div>
      <div className="absolute top-1/4 -left-20 w-72 h-72 bg-brand-secondary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-brand-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
    </section>
  );

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Admin", href: "/admin" },
          { label: "Content", href: "/admin/content" },
          { label: "Hero" },
        ]}
      />
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-brand-text mb-2">
          Homepage Hero
        </h1>
        <p className="text-brand-text-muted">
          Edit the homepage hero section with live preview
        </p>
      </div>

      <div className="flex gap-8">
        <div className="w-1/2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-brand-text">Editor</h2>
              <div className="flex items-center gap-4">
                {lastSaved && (
                  <span className="text-sm text-gray-500">
                    Last saved: {lastSaved.toLocaleTimeString()}
                  </span>
                )}
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="btn-secondary text-sm"
                >
                  {isSaving ? "Saving..." : "Save Draft"}
                </button>
                <button
                  onClick={handlePublish}
                  disabled={isSaving}
                  className="btn-primary text-sm"
                >
                  {isSaving ? "Publishing..." : "Publish"}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={content.headline}
                  onChange={(e) =>
                    setContent({ ...content, headline: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  placeholder="Enter headline..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subheadline
                </label>
                <textarea
                  value={content.subheadline}
                  onChange={(e) =>
                    setContent({ ...content, subheadline: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  placeholder="Enter subheadline..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={content.cta_text}
                    onChange={(e) =>
                      setContent({ ...content, cta_text: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                    placeholder="Button text..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Button Link
                  </label>
                  <input
                    type="text"
                    value={content.cta_link}
                    onChange={(e) =>
                      setContent({ ...content, cta_link: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                    placeholder="/products"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Schedule Publish
                </label>
                <input
                  type="datetime-local"
                  value={
                    content.scheduled_publish_at
                      ? new Date(content.scheduled_publish_at)
                          .toISOString()
                          .slice(0, 16)
                      : ""
                  }
                  onChange={(e) =>
                    setContent({
                      ...content,
                      scheduled_publish_at: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Leave empty to publish immediately
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-1/2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-brand-text">Live Preview</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setPreviewMode("desktop")}
                  className={`px-3 py-1 rounded text-sm ${
                    previewMode === "desktop"
                      ? "bg-brand-primary text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  Desktop
                </button>
                <button
                  onClick={() => setPreviewMode("mobile")}
                  className={`px-3 py-1 rounded text-sm ${
                    previewMode === "mobile"
                      ? "bg-brand-primary text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  Mobile
                </button>
              </div>
            </div>
            <PreviewFrame mode={previewMode}>
              {previewContent}
            </PreviewFrame>
          </div>
        </div>
      </div>
    </div>
  );
}
