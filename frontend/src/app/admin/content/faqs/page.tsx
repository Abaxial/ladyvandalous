"use client";

import { useState, useEffect } from "react";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";

interface FAQCategory {
  id: number;
  name: string;
  sort_order: number;
}

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category_id: number | null;
  sort_order: number;
  is_published: boolean;
  category?: FAQCategory;
}

export default function FAQManagerPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [categories, setCategories] = useState<FAQCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [faqsRes, categoriesRes] = await Promise.all([
        fetch("/api/v1/content/faqs/all"),
        fetch("/api/v1/content/faq/categories"),
      ]);

      if (faqsRes.ok) {
        const data = await faqsRes.json();
        setFaqs(data);
      }
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch FAQs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddFaq = async (faq: Partial<FAQ>) => {
    try {
      setIsSaving(true);
      const response = await fetch("/api/v1/content/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(faq),
      });
      if (response.ok) {
        const newFaq = await response.json();
        setFaqs([...faqs, newFaq]);
        setShowAddModal(false);
      }
    } catch (error) {
      console.error("Failed to add FAQ:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateFaq = async (faq: FAQ) => {
    try {
      setIsSaving(true);
      const response = await fetch(`/api/v1/content/faqs/${faq.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(faq),
      });
      if (response.ok) {
        const updatedFaq = await response.json();
        setFaqs(faqs.map((f) => (f.id === faq.id ? updatedFaq : f)));
        setEditingFaq(null);
      }
    } catch (error) {
      console.error("Failed to update FAQ:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFaq = async (faqId: number) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;

    try {
      setIsSaving(true);
      const response = await fetch(`/api/v1/content/faqs/${faqId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setFaqs(faqs.filter((f) => f.id !== faqId));
      }
    } catch (error) {
      console.error("Failed to delete FAQ:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCategory = async (name: string) => {
    try {
      const response = await fetch("/api/v1/content/faq/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, sort_order: categories.length }),
      });
      if (response.ok) {
        const newCategory = await response.json();
        setCategories([...categories, newCategory]);
      }
    } catch (error) {
      console.error("Failed to add category:", error);
    }
  };

  const handleReorder = async (faqs: FAQ[]) => {
    const faqOrders = faqs.map((f, index) => ({
      id: f.id,
      sort_order: index,
    }));

    try {
      await fetch("/api/v1/content/faqs/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(faqOrders),
      });
      setFaqs(faqs);
    } catch (error) {
      console.error("Failed to reorder FAQs:", error);
    }
  };

  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === null || faq.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Admin", href: "/admin" },
          { label: "Content", href: "/admin/content" },
          { label: "FAQs" },
        ]}
      />
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-brand-text mb-2">
            FAQs
          </h1>
          <p className="text-brand-text-muted">
            Manage frequently asked questions and categories
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
        >
          Add FAQ
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
          />
        </div>
        <select
          value={selectedCategory || ""}
          onChange={(e) =>
            setSelectedCategory(e.target.value ? Number(e.target.value) : null)
          }
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : filteredFaqs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No FAQs found. Click "Add FAQ" to create one.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredFaqs.map((faq, index) => (
              <div
                key={faq.id}
                className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => setEditingFaq(faq)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (index > 0) {
                          const newFaqs = [...filteredFaqs];
                          [newFaqs[index - 1], newFaqs[index]] = [
                            newFaqs[index],
                            newFaqs[index - 1],
                          ];
                          handleReorder(newFaqs);
                        }
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ▲
                    </button>
                    <span className="text-xs text-gray-400">{index + 1}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (index < filteredFaqs.length - 1) {
                          const newFaqs = [...filteredFaqs];
                          [newFaqs[index], newFaqs[index + 1]] = [
                            newFaqs[index + 1],
                            newFaqs[index],
                          ];
                          handleReorder(newFaqs);
                        }
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ▼
                    </button>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-brand-text">
                        {faq.question}
                      </h3>
                      {faq.category && (
                        <span className="px-2 py-0.5 bg-brand-muted text-brand-primary text-xs rounded-full">
                          {faq.category.name}
                        </span>
                      )}
                      {!faq.is_published && (
                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-2">
                      {faq.answer}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFaq(faq.id);
                    }}
                    className="text-gray-400 hover:text-red-500"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingFaq && (
        <FAQEditModal
          faq={editingFaq}
          categories={categories}
          onSave={handleUpdateFaq}
          onClose={() => setEditingFaq(null)}
        />
      )}

      {showAddModal && (
        <FAQAddModal
          categories={categories}
          onSave={handleAddFaq}
          onClose={() => setShowAddModal(false)}
          onAddCategory={handleAddCategory}
        />
      )}
    </div>
  );
}

function FAQEditModal({
  faq,
  categories,
  onSave,
  onClose,
}: {
  faq: FAQ;
  categories: FAQCategory[];
  onSave: (faq: FAQ) => void;
  onClose: () => void;
}) {
  const [question, setQuestion] = useState(faq.question);
  const [answer, setAnswer] = useState(faq.answer);
  const [categoryId, setCategoryId] = useState(faq.category_id || 0);
  const [isPublished, setIsPublished] = useState(faq.is_published);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl m-4">
        <h2 className="text-xl font-bold mb-4">Edit FAQ</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Question
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Answer
            </label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={categoryId || ""}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
            >
              <option value="">No Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              id="isPublished"
              className="rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
            />
            <label htmlFor="isPublished" className="text-sm text-gray-700">
              Published
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={() =>
              onSave({
                ...faq,
                question,
                answer,
                category_id: categoryId || null,
                is_published: isPublished,
              })
            }
            className="btn-primary"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function FAQAddModal({
  categories,
  onSave,
  onClose,
  onAddCategory,
}: {
  categories: FAQCategory[];
  onSave: (faq: Partial<FAQ>) => void;
  onClose: () => void;
  onAddCategory: (name: string) => void;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [categoryId, setCategoryId] = useState(0);
  const [newCategory, setNewCategory] = useState("");

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl m-4">
        <h2 className="text-xl font-bold mb-4">Add New FAQ</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Question
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              placeholder="Enter question..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Answer
            </label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              placeholder="Enter answer..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <div className="flex gap-2">
              <select
                value={categoryId || ""}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              >
                <option value="">No Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  placeholder="New category..."
                />
                <button
                  onClick={() => {
                    if (newCategory.trim()) {
                      onAddCategory(newCategory.trim());
                      setNewCategory("");
                    }
                  }}
                  className="btn-secondary"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={() =>
              onSave({
                question,
                answer,
                category_id: categoryId || null,
                is_published: true,
                sort_order: 0,
              })
            }
            className="btn-primary"
            disabled={!question || !answer}
          >
            Add FAQ
          </button>
        </div>
      </div>
    </div>
  );
}
