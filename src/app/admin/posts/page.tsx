"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import type { Post } from "@/app/_types/Post";
import type { PostApiResponse } from "@/app/_types/PostApiResponse";
import Link from "next/link";
import AdminPostSummary from "@/app/_components/AdminPostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faNewspaper,
  faSearch,
  faFilter,
  faArrowUpAZ,
  faArrowDownAZ,
  faCalendarDays,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";

type SortOption = "date-desc" | "date-asc" | "title-asc" | "title-desc";

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // フィルター・ソート用State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>("date-desc");

  const fetchPosts = useCallback(async () => {
    try {
      const requestUrl = `/api/posts`;
      const response = await fetch(requestUrl, {
        method: "GET",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("データの取得に失敗しました");
      }
      const postResponse: PostApiResponse[] = await response.json();
      setPosts(
        postResponse.map((rawPost) => ({
          id: rawPost.id,
          title: rawPost.title,
          content: rawPost.content,
          coverImage: {
            url: rawPost.coverImageURL,
            width: 1000,
            height: 1000,
          },
          createdAt: rawPost.createdAt,
          categories: rawPost.categories.map((category) => ({
            id: category.category.id,
            name: category.category.name,
          })),
        })),
      );
    } catch (e) {
      setFetchError(
        e instanceof Error ? e.message : "予期せぬエラーが発生しました",
      );
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const reloadAction = async () => {
    await fetchPosts();
  };

  // 全カテゴリを抽出
  const allCategories = useMemo(() => {
    if (!posts) return [];
    const categoryMap = new Map<string, string>();
    posts.forEach((post) => {
      post.categories.forEach((cat) => {
        categoryMap.set(cat.id, cat.name);
      });
    });
    return Array.from(categoryMap, ([id, name]) => ({ id, name }));
  }, [posts]);

  // フィルター・ソート適用
  const filteredAndSortedPosts = useMemo(() => {
    if (!posts) return [];

    let result = [...posts];

    // 検索フィルター
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((post) =>
        post.title.toLowerCase().includes(query),
      );
    }

    // カテゴリフィルター
    if (selectedCategory) {
      result = result.filter((post) =>
        post.categories.some((cat) => cat.id === selectedCategory),
      );
    }

    // ソート
    result.sort((a, b) => {
      switch (sortOption) {
        case "date-desc":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "date-asc":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "title-asc":
          return a.title.localeCompare(b.title, "ja");
        case "title-desc":
          return b.title.localeCompare(a.title, "ja");
        default:
          return 0;
      }
    });

    return result;
  }, [posts, searchQuery, selectedCategory, sortOption]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setSortOption("date-desc");
  };

  const hasActiveFilters = searchQuery || selectedCategory || sortOption !== "date-desc";

  if (fetchError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
        <p className="font-medium">エラーが発生しました</p>
        <p className="text-sm">{fetchError}</p>
      </div>
    );
  }

  if (!posts) {
    return (
      <div className="flex h-64 items-center justify-center">
        <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <main className="pb-10">
      {/* ヘッダーセクション */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-800">
            <FontAwesomeIcon icon={faNewspaper} className="mr-3 text-indigo-500" />
            投稿記事の管理
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {posts.length} 件中 {filteredAndSortedPosts.length} 件を表示
          </p>
        </div>
        <Link href="/admin/posts/new">
          <button
            type="button"
            className={twMerge(
              "flex items-center gap-2 rounded-lg px-4 py-2.5 font-medium",
              "bg-indigo-600 text-white shadow-sm",
              "transition-all hover:bg-indigo-700 hover:shadow-md",
            )}
          >
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4" />
            新規作成
          </button>
        </Link>
      </div>

      {/* フィルター・ソートコントロール */}
      <div className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* 検索 */}
        <div className="relative">
          <FontAwesomeIcon
            icon={faSearch}
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="タイトルで検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* カテゴリ・ソート */}
        <div className="flex flex-wrap items-center gap-3">
          {/* カテゴリフィルター */}
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faFilter} className="h-4 w-4 text-slate-400" />
            <select
              value={selectedCategory || ""}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">すべてのカテゴリ</option>
              {allCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* ソート */}
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faCalendarDays} className="h-4 w-4 text-slate-400" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="date-desc">新しい順</option>
              <option value="date-asc">古い順</option>
              <option value="title-asc">タイトル昇順 (A→Z)</option>
              <option value="title-desc">タイトル降順 (Z→A)</option>
            </select>
          </div>

          {/* クリアボタン */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100"
            >
              <FontAwesomeIcon icon={faTimes} className="h-3 w-3" />
              クリア
            </button>
          )}
        </div>
      </div>

      {/* 記事一覧 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        <AnimatePresence mode="popLayout">
          {filteredAndSortedPosts.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-lg border-2 border-dashed border-slate-200 p-12 text-center"
            >
              <FontAwesomeIcon icon={faNewspaper} className="mb-3 h-12 w-12 text-slate-300" />
              {posts.length === 0 ? (
                <>
                  <p className="text-slate-500">まだ記事がありません</p>
                  <Link href="/admin/posts/new" className="mt-2 inline-block text-sm text-indigo-600 hover:underline">
                    最初の記事を作成する
                  </Link>
                </>
              ) : (
                <p className="text-slate-500">条件に一致する記事がありません</p>
              )}
            </motion.div>
          ) : (
            filteredAndSortedPosts.map((post) => (
              <motion.div
                key={post.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AdminPostSummary
                  post={post}
                  reloadAction={reloadAction}
                  setIsSubmitting={setIsSubmitting}
                />
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </motion.div>

      {/* 処理中オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-xl bg-white px-8 py-5 shadow-2xl">
            <FontAwesomeIcon
              icon={faSpinner}
              className="h-5 w-5 animate-spin text-indigo-600"
            />
            <span className="font-medium text-slate-700">処理中...</span>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;
