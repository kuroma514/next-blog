"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import type { Post } from "@/app/_types/Post";
import type { PostApiResponse } from "@/app/_types/PostApiResponse";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faTag } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import dayjs from "dayjs";
import DOMPurify from "isomorphic-dompurify";
import { motion } from "framer-motion";

const Page: React.FC = () => {
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { id } = useParams() as { id: string };

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const requestUrl = `/api/posts/${id}`;
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        const postApiResponse: PostApiResponse = await response.json();
        setPost({
          id: postApiResponse.id,
          title: postApiResponse.title,
          content: postApiResponse.content,
          coverImage: {
            url: postApiResponse.coverImageURL,
            width: 1000,
            height: 1000,
          },
          createdAt: postApiResponse.createdAt,
          categories: postApiResponse.categories.map((category) => ({
            id: category.category.id,
            name: category.category.name,
          })),
        });
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, [id]);

  if (fetchError) {
    return (
      <div className="rounded-md bg-red-50 p-4 text-red-500">{fetchError}</div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!post) {
    return <div>指定idの投稿の取得に失敗しました。</div>;
  }

  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: [
      "b", "strong", "i", "em", "u", "br",
      "p", "h1", "h2", "h3", "h4", "h5", "h6",
      "ul", "ol", "li", "blockquote", "code", "pre",
      "a", "img", "hr", "table", "thead", "tbody", "tr", "th", "td"
    ],
    ADD_ATTR: ["target", "href", "src", "alt", "class"],
  });

  return (
    <motion.main
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-100 shadow-md">
        {post.coverImage && post.coverImage.url ? (
          <Image
            src={post.coverImage.url}
            alt={post.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 800px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-400">
             <span className="text-xl font-medium">No Image</span>
          </div>
        )}
      </div>

      <div className="px-2 md:px-4">
        <div className="mb-6">
          <div className="mb-4 flex flex-wrap items-center gap-3">
             <time className="text-sm font-medium text-slate-500">
               {dayjs(post.createdAt).format("YYYY-MM-DD")}
             </time>
             {post.categories.map((c) => (
               <span key={c.id} className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                  <FontAwesomeIcon icon={faTag} className="mr-1 h-3 w-3" />
                  {c.name}
               </span>
             ))}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            {post.title}
          </h1>
        </div>

        <div
          className="prose prose-lg prose-slate w-full max-w-none prose-headings:font-bold prose-a:text-blue-600 hover:prose-a:text-blue-500 prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </div>
    </motion.main>
  );
};

export default Page;
