import { Link } from '@inertiajs/react';
import type { ProductCardData } from '@/types';
import { PriceDisplay } from './PriceDisplay';

interface ProductCardProps {
    product: ProductCardData;
}

export function ProductCard({ product }: ProductCardProps) {
    return (
        <article className="group flex flex-col">
            <Link
                href={`/produk/${product.slug}`}
                className="block overflow-hidden rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA] transition-colors duration-150 group-hover:border-[#68463A]"
            >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#FAF6EF]">
                    <img
                        src={product.primary_image.url}
                        alt={product.primary_image.alt_text}
                        width={800}
                        height={1000}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                </div>
            </Link>

            <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
                <div>
                    <p className="text-[13px] text-[#68463A]">{product.category.name}</p>
                    <h3 className="mt-0.5 font-display text-[21px] font-medium leading-[1.25] text-[#34251F]">
                        <Link href={`/produk/${product.slug}`} className="hover:underline underline-offset-4">
                            {product.name}
                        </Link>
                    </h3>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2 pt-0.5">
                    <p className="text-[15px] font-semibold text-[#34251F]">
                        {product.has_available_variant ? (
                            <PriceDisplay amountRp={product.starting_price_rp} prefix="Mulai" />
                        ) : (
                            <span className="text-[#A52E37]">Habis</span>
                        )}
                    </p>
                    <span className="text-[13px] text-[#68463A]">
                        {product.variant_count} ukuran
                    </span>
                </div>
            </div>
        </article>
    );
}
