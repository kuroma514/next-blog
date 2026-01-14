"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faImage, faSave, faTrash, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import Link from "next/link";
import { motion } from "framer-motion";

// カテゴリをフェッチしたときのレスポンスのデータ型
type RawApiCategoryResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

// 投稿記事をフェッチしたときのレスポンスのデータ型
type PostApiResponse = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

// 投稿記事のカテゴリ選択用のデータ型
type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
};

// 投稿記事の編集ページ
const Page: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");

  const { id } = useParams() as { id: string };
  const router = useRouter();

  // カテゴリ配列 (State)
  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  // 編集前の投稿記事のデータ (State)
  const [rawApiPostResponse, setRawApiPostResponse] =
    useState<PostApiResponse | null>(null);

  // 投稿記事の取得
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const requestUrl = `/api/posts/${id}`;
        const res = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) {
          setRawApiPostResponse(null);
          throw new Error(`${res.status}: ${res.statusText}`);
        }
        const apiResBody = (await res.json()) as PostApiResponse;
        setRawApiPostResponse(apiResBody);
      } catch (error) {
        const errorMsg =
          error instanceof Error
            ? `投稿記事の取得に失敗しました: ${error.message}`
            : `予期せぬエラーが発生しました ${error}`;
        console.error(errorMsg);
        setFetchErrorMsg(errorMsg);
      }
    };

    fetchPost();
  }, [id]);

  // カテゴリの一覧の取得
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const requestUrl = "/api/categories";
        const res = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) {
          setCheckableCategories(null);
          throw new Error(`${res.status}: ${res.statusText}`);
        }
        const apiResBody = (await res.json()) as RawApiCategoryResponse[];
        setCheckableCategories(
          apiResBody.map((body) => ({
            id: body.id,
            name: body.name,
            isSelect: false,
          })),
        );
      } catch (error) {
        const errorMsg =
          error instanceof Error
            ? `カテゴリの一覧のフェッチに失敗しました: ${error.message}`
            : `予期せぬエラーが発生しました ${error}`;
        console.error(errorMsg);
        setFetchErrorMsg(errorMsg);
      }
    };
    fetchCategories();
  }, []);

  // 投稿記事のデータが取得できたらカテゴリの選択状態を更新する
  useEffect(() => {
    if (isInitialized) return;
    if (!rawApiPostResponse || !checkableCategories) return;

    setNewTitle(rawApiPostResponse.title);
    setNewContent(rawApiPostResponse.content);
    setNewCoverImageURL(rawApiPostResponse.coverImageURL);

    const selectedIds = new Set(
      rawApiPostResponse.categories.map((c) => c.category.id),
    );
    setCheckableCategories(
      checkableCategories.map((category) => ({
        ...category,
        isSelect: selectedIds.has(category.id),
      })),
    );
    setIsInitialized(true);
  }, [isInitialized, rawApiPostResponse, checkableCategories]);

  // チェックボックスの状態 (State) を更新する関数
  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;

    setCheckableCategories(
      checkableCategories.map((category) =>
        category.id === categoryId
          ? { ...category, isSelect: !category.isSelect }
          : category,
      ),
    );
  };

  const updateNewTitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewTitle(e.target.value);
  };

  const updateNewContent = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewContent(e.target.value);
  };

  const updateNewCoverImageURL = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCoverImageURL(e.target.value);
  };

  // フォームの送信処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);

    try {
      const requestBody = {
        title: newTitle,
        content: newContent,
        coverImageURL: newCoverImageURL,
        categoryIds: checkableCategories
          ? checkableCategories.filter((c) => c.isSelect).map((c) => c.id)
          : [],
      };
      const requestUrl = `/api/admin/posts/${id}`;
      console.log(`${requestUrl} => ${JSON.stringify(requestBody, null, 2)}`);
      const res = await fetch(requestUrl, {
        method: "PUT",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }

      setIsSubmitting(false);
      router.push("/admin/posts");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事のPUTリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
      setIsSubmitting(false);
    }
  };

  // 削除処理
  const handleDelete = async () => {
    if (!window.confirm(`この記事を本当に削除しますか？`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const requestUrl = `/api/admin/posts/${id}`;
      const res = await fetch(requestUrl, {
        method: "DELETE",
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }

      router.push("/admin/posts");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `削除に失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (fetchErrorMsg) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
        {fetchErrorMsg}
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="flex h-64 items-center justify-center">
        <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="pb-10"
    >
      {/* ヘッダー */}
      <div className="mb-8">
        <Link
          href="/admin/posts"
          className="mb-4 inline-flex items-center text-sm text-slate-500 transition-colors hover:text-slate-700"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2 h-3 w-3" />
          記事一覧に戻る
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">投稿記事の編集</h1>
      </div>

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

      <form
        onSubmit={handleSubmit}
        className={twMerge(
          "space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm",
          isSubmitting && "pointer-events-none opacity-50",
        )}
      >
        {/* タイトル */}
        <div className="space-y-2">
          <label htmlFor="title" className="block text-sm font-semibold text-slate-700">
            タイトル <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={newTitle}
            onChange={updateNewTitle}
            placeholder="記事のタイトルを入力"
            required
          />
        </div>

        {/* 本文 */}
        <div className="space-y-2">
          <label htmlFor="content" className="block text-sm font-semibold text-slate-700">
            本文 <span className="text-red-500">*</span>
          </label>
          <textarea
            id="content"
            name="content"
            className="h-64 w-full resize-none rounded-lg border border-slate-300 px-4 py-2.5 text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={newContent}
            onChange={updateNewContent}
            placeholder="記事の本文を入力（HTML形式も可）"
            required
          />
        </div>

        {/* カバーイメージURL */}
        <div className="space-y-2">
          <label htmlFor="coverImageURL" className="flex items-center text-sm font-semibold text-slate-700">
            <FontAwesomeIcon icon={faImage} className="mr-2 text-slate-400" />
            カバーイメージ (URL) <span className="ml-1 text-red-500">*</span>
          </label>
          <input
            type="url"
            id="coverImageURL"
            name="coverImageURL"
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={newCoverImageURL}
            onChange={updateNewCoverImageURL}
            placeholder="https://example.com/image.jpg"
            required
          />
        </div>

        {/* カテゴリ */}
        <div className="space-y-2">
          <div className="text-sm font-semibold text-slate-700">カテゴリ</div>
          <div className="flex flex-wrap gap-2">
            {checkableCategories!.length > 0 ? (
              checkableCategories!.map((c) => (
                <label
                  key={c.id}
                  className={twMerge(
                    "flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                    c.isSelect
                      ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <input
                    id={c.id}
                    type="checkbox"
                    checked={c.isSelect}
                    className="sr-only"
                    onChange={() => switchCategoryState(c.id)}
                  />
                  <span>{c.name}</span>
                </label>
              ))
            ) : (
              <div className="text-sm text-slate-400">選択可能なカテゴリがありません</div>
            )}
          </div>
        </div>

        {/* ボタン */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            className={twMerge(
              "flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium",
              "border border-red-200 bg-red-50 text-red-600",
              "transition-colors hover:bg-red-100",
            )}
            onClick={handleDelete}
          >
            <FontAwesomeIcon icon={faTrash} className="h-4 w-4" />
            削除
          </button>
          <button
            type="submit"
            className={twMerge(
              "flex items-center gap-2 rounded-lg px-6 py-2.5 font-medium",
              "bg-indigo-600 text-white shadow-sm",
              "transition-all hover:bg-indigo-700 hover:shadow-md",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
            disabled={isSubmitting}
          >
            <FontAwesomeIcon icon={faSave} className="h-4 w-4" />
            更新
          </button>
        </div>
      </form>
    </motion.main>
  );
};

export default Page;
