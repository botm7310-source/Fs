import { Link } from "wouter";
import { formatIqd, timeAgo } from "@/lib/format";

export interface ListingCardData {
  id: string;
  title: string;
  description: string;
  priceIqd: number;
  imageUrl: string;
  category: string;
  sellerName: string;
  likeCount: number;
  commentCount: number;
  createdAt: string | Date;
}

export default function ListingCard({ item }: { item: ListingCardData }) {
  return (
    <Link
      to={`/listing/${item.id}`}
      className="glass card-hover group flex flex-col overflow-hidden rounded-[2rem]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(200_60%_12%/0.6)]">
        <img
          src={item.imageUrl}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        <span className="absolute top-3 right-3 rounded-full border border-[hsl(190_90%_85%/0.4)] bg-[hsl(205_70%_10%/0.6)] px-3 py-1 text-[11px] font-bold text-[hsl(190_100%_88%)] backdrop-blur">
          {item.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 text-base font-extrabold text-[hsl(195_70%_96%)]">{item.title}</h3>
        <p className="line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-[hsl(195_40%_82%)]">
          {item.description || "بدون وصف"}
        </p>
        <div className="mt-1 flex items-center justify-between">
          <span className="price-tag text-lg">{formatIqd(item.priceIqd)}</span>
          <span className="text-[11px] text-[hsl(195_40%_78%)]">{timeAgo(item.createdAt)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between border-t border-[hsl(190_80%_85%/0.15)] pt-2 text-xs text-[hsl(195_45%_82%)]">
          <span className="truncate">👤 {item.sellerName}</span>
          <span className="flex items-center gap-3">
            <span>❤️ {item.likeCount}</span>
            <span>💬 {item.commentCount}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
