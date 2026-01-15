"use client";

import { useState, useEffect } from "react";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import PreviewFrame from "@/components/admin/PreviewFrame";

interface AboutPage {
  id: number;
  content: string;
  last_published_at: string | null;
}

export default function AboutEditorPage() {
  const [content, setContent] = useState<AboutPage>({
    id: 0,
    content: `# About Us

We are a whimsical shop filled with delightful treasures and hand-picked products that will make you smile.

## Our Mission

To bring joy to everyday shopping with products that spark happiness and creativity.

## Our Story

Founded with a simple belief: shopping should be fun! We've curated a collection of products that we genuinely love and think you'll love too.`,
    last_published_at: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [editMode, setEditMode] = useState<"markdown" | "wysiwyg">("markdown");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/v1/content/about");
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error("Failed to fetch about page:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const response = await fetch("/api/v1/content/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.content }),
      });
      if (response.ok) {
        setLastSaved(new Date());
      }
    } catch (error) {
      console.error("Failed to save about page:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setIsSaving(true);
      const response = await fetch("/api/v1/content/about/publish", {
        method: "POST",
      });
      if (response.ok) {
        setLastSaved(new Date());
        fetchContent();
      }
    } catch (error) {
      console.error("Failed to publish about page:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const renderMarkdown = (text: string) => {
    const lines = text.split("\n");
    const elements: JSX.Element[] = [];
    let listItems: string[] = [];
    let inList = false;

    lines.forEach((line, index) => {
      if (line.startsWith("# ")) {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
              {listItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        elements.push(
          <h1 key={index} className="text-3xl font-bold mb-4">
            {line.slice(2)}
          </h1>
        );
      } else if (line.startsWith("## ")) {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
              {listItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        elements.push(
          <h2 key={index} className="text-2xl font-bold mb-3 mt-6">
            {line.slice(3)}
          </h2>
        );
      } else if (line.startsWith("- ")) {
        inList = true;
        listItems.push(line.slice(2));
      } else if (line.trim() === "") {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
              {listItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
      } else {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
              {listItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        elements.push(
          <p key={index} className="text-gray-600 mb-2">
            {line}
          </p>
        );
      }
    });

    if (inList) {
      elements.push(
        <ul key="final-list" className="list-disc pl-6 mb-4">
          {listItems.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    }

    return elements;
  };

  const previewContent = (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="prose prose-lg max-w-none">
        {renderMarkdown(content.content)}
      </div>
    </div>
  );

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Admin", href: "/admin" },
          { label: "Content", href: "/admin/content" },
          { label: "About Page" },
        ]}
      />
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-brand-text mb-2">
          About Page
        </h1>
        <p className="text-brand-text-muted">
          Edit the about page with markdown or WYSIWYG editor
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

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setEditMode("markdown")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  editMode === "markdown"
                    ? "bg-brand-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Markdown
              </button>
              <button
                onClick={() => setEditMode("wysiwyg")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  editMode === "wysiwyg"
                    ? "bg-brand-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                WYSIWYG
              </button>
            </div>

            {editMode === "markdown" ? (
              <textarea
                value={content.content}
                onChange={(e) => setContent({ ...content, content: e.target.value })}
                className="w-full h-96 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent font-mono text-sm"
                placeholder="Write your about page content in markdown..."
              />
            ) : (
              <div className="w-full h-96 px-4 py-3 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-brand-primary focus-within:border-transparent">
                <div className="flex gap-2 mb-2 pb-2 border-b border-gray-200">
                  <button className="p-1 hover:bg-gray-100 rounded">B</button>
                  <button className="p-1 hover:bg-gray-100 rounded italic">I</button>
                  <button className="p-1 hover:bg-gray-100 rounded underline">U</button>
                  <span className="border-r border-gray-300 mx-2" />
                  <button className="p-1 hover:bg-gray-100 rounded">H1</button>
                  <button className="p-1 hover:bg-gray-100 rounded">H2</button>
                  <span className="border-r border-gray-300 mx-2" />
                  <button className="p-1 hover:bg-gray-100 rounded">•</button>
                  <button className="p-1 hover:bg-gray-100 rounded">1.</button>
                  <span className="border-r border-gray-300 mx-2" />
                  <button className="p-1 hover:bg-gray-100 rounded">🔗</button>
                  <button className="p-1 hover:bg-gray-100 rounded">🖼</button>
                </div>
                <textarea
                  value={content.content}
                  onChange={(e) => setContent({ ...content, content: e.target.value })}
                  className="w-full h-80 border-none focus:ring-0 resize-none"
                  placeholder="Write your about page content..."
                />
              </div>
            )}

            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                💡 Tip: Use Markdown syntax for formatting. Click "Preview" to see how it will look.
              </p>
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
