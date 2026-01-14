"use client";
import type { Post } from "@/app/_types/Post";
import dayjs from "dayjs";
import { twMerge } from "tailwind-merge";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faTrash, faTag } from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";

type Props = {
  post: Post;
  reloadAction: () => Promise<void>;
  setIsSubmitting: (isSubmitting: boolean) => void;
};

const AdminPostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const dtFmt = "YYYY/MM/DD HH:mm";

  // 「削除」のボタンが押下されたときにコールされる関数
  const handleDelete = async (post: Post) => {
    // prettier-ignore
    if (!window.confirm(`投稿記事「${post.title}」を本当に削除しますか？`)) {
      return;
    }

    try {
      props.setIsSubmitting(true);
      const requestUrl = `/api/admin/posts/${post.id}`;
      const res = await fetch(requestUrl, {
        method: "DELETE",
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      await props.reloadAction();
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事のDELETEリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      props.setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex">
        {/* 画像プレビュー */}
        <div className="relative h-32 w-40 shrink-0 overflow-hidden bg-slate-100">
          {post.coverImage && post.coverImage.url ? (
            <Image
              src={post.coverImage.url}
              alt={post.title}
              fill
              className="object-cover"
              sizes="160px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-300">
              <span className="text-xs">No Image</span>
            </div>
          )}
        </div>

        {/* コンテンツ */}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <time className="text-xs text-slate-400">
                {dayjs(post.createdAt).format(dtFmt)}
              </time>
              {post.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/admin/categories/${category.id}`}
                  className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 transition-colors hover:bg-slate-200"
                >
                  <FontAwesomeIcon icon={faTag} className="mr-1 h-2 w-2" />
                  {category.name}
                </Link>
              ))}
            </div>
            <Link href={`/posts/${post.id}`} className="block">
              <h3 className="line-clamp-1 text-base font-bold text-slate-800 transition-colors group-hover:text-indigo-600">
                {post.title}
              </h3>
            </Link>
          </div>

          {/* アクションボタン */}
          <div className="mt-3 flex justify-end gap-2">
            <Link href={`/admin/posts/${post.id}`}>
              <button
                type="button"
                className={twMerge(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                  "border border-indigo-200 bg-indigo-50 text-indigo-600",
                  "transition-colors hover:bg-indigo-100",
                )}
              >
                <FontAwesomeIcon icon={faPen} className="h-3 w-3" />
                編集
              </button>
            </Link>

            <button
              type="button"
              className={twMerge(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                "border border-red-200 bg-red-50 text-red-600",
                "transition-colors hover:bg-red-100",
              )}
              onClick={() => {
                handleDelete(post);
              }}
            >
              <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
              削除
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminPostSummary;
