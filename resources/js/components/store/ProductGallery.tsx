import { useState } from 'react';
import type { ProductImageData } from '@/types';

interface ProductGalleryProps {
    images: ProductImageData[];
    productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
    const safeImages =
        images.length > 0
            ? images
            : [{ id: 0, url: '/images/demo/belgian-chocolate-main.png', alt_text: productName, is_primary: true }];

    const [activeIndex, setActiveIndex] = useState(0);
    const active = safeImages[activeIndex] ?? safeImages[0];

    return (
        <div className="space-y-3">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-[10px] border border-[#E8DDD1] bg-[#FFFDFA]">
                <img
                    src={active.url}
                    alt={active.alt_text}
                    width={800}
                    height={1000}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                />
            </div>

            {safeImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1" role="list" aria-label="Galeri foto produk">
                    {safeImages.map((img, index) => {
                        const isSelected = index === activeIndex;
                        return (
                            <button
                                key={img.id}
                                type="button"
                                onClick={() => setActiveIndex(index)}
                                aria-label={`Tampilkan foto ${index + 1}`}
                                aria-pressed={isSelected}
                                className={`h-20 w-16 shrink-0 overflow-hidden rounded-[8px] border transition-colors cursor-pointer ${
                                    isSelected ? 'border-[#34251F] ring-1 ring-[#34251F]' : 'border-[#E8DDD1] hover:border-[#68463A]'
                                }`}
                            >
                                <img
                                    src={img.url}
                                    alt={img.alt_text}
                                    width={160}
                                    height={200}
                                    className="h-full w-full object-cover"
                                />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
