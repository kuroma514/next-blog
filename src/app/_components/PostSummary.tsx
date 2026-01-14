"use client";
import type { Post } from "@/app/_types/Post";
import dayjs from "dayjs";
import { twMerge } from "tailwind-merge";
import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";

type Props = {
  post: Post;
};

const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const dtFmt = "YYYY-MM-DD";
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: [], // Remove all tags for summary text
  });

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <Link href={`/posts/${post.id}`} className="flex h-full flex-col">
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          {post.coverImage && post.coverImage.url ? (
            <Image
              src={post.coverImage.url}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
             <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-400">
               <span className="text-sm font-medium">No Image</span>
             </div>
          )}
        </div>
        
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <time className="text-xs font-medium text-slate-500">
              {dayjs(post.createdAt).format(dtFmt)}
            </time>
            <div className="flex gap-2">
              {post.categories.map((category) => (
                <span
                  key={category.id}
                  className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600"
                >
                  {category.name}
                </span>
              ))}
            </div>
          </div>
          
          <h2 className="mb-2 line-clamp-2 text-lg font-bold text-slate-800 transition-colors group-hover:text-blue-600">
            {post.title}
          </h2>
          
          <div
            className="mb-4 line-clamp-3 flex-1 text-sm text-slate-600"
            dangerouslySetInnerHTML={{ __html: safeHTML }}
          />
          
          <div className="mt-auto pt-2 text-sm font-bold text-blue-500">
            Read more &rarr;
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PostSummary;
