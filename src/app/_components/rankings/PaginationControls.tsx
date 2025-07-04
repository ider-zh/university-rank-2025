
import { useTranslations } from 'next-intl';
import React from 'react';
import { Pagination, PaginationEllipsis, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "~/components/ui/pagination";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  startIndex: number;
  onPageChange: (page: number) => void;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  startIndex,
  onPageChange,
}) => {
  // --- 新增的页码生成逻辑 ---
  const getPageNumbers = () => {
    const pages = [];
    const visiblePageCount = 3; // 在当前页周围显示多少个页码
    const half = Math.floor(visiblePageCount / 2);

    let start = Math.max(currentPage - half, 1);
    let end = Math.min(start + visiblePageCount - 1, totalPages);

    if (end - start < visiblePageCount - 1) {
      start = Math.max(end - visiblePageCount + 1, 1);
    }

    // 始终显示第一页
    if (start > 1) {
      pages.push(1);
      // 如果第一页和滑动窗口之间有间隙，则显示省略号
      if (start > 2) {
        pages.push('...');
      }
    }

    // 生成滑动窗口内的页码
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    // 始终显示最后一页
    if (end < totalPages) {
      // 如果滑动窗口和最后一页之间有间隙，则显示省略号
      if (end < totalPages - 1) {
        pages.push('...');
      }
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();
  const t = useTranslations();
  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-muted-foreground">
        {t('showing')} {startIndex + 1}-{Math.min(startIndex + itemsPerPage, totalItems)} {t('of')} {totalItems} {t('universities')}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-sm">{t('go-to-page')}:</span>
          <input
            type="number"
            min="1"
            max={totalPages}
            value={currentPage}
            onChange={(e) => {
              const page = parseInt(e.target.value);
              if (page >= 1 && page <= totalPages) {
                onPageChange(page);
              }
            }}
            className="w-16 px-2 py-1 border border-gray-300 rounded text-center text-sm"
          />
          <span className="text-sm">{t('of')} {totalPages}</span>
        </div>

        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => onPageChange(currentPage - 1)}
                className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>

            {/* --- 使用新的逻辑渲染页码 --- */}
            {pageNumbers.map((page, index) => (
              <PaginationItem key={`${page}-${index}`}>
                {typeof page === 'number' ? (
                  <PaginationLink
                    onClick={() => onPageChange(page)}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                ) : (
                  <PaginationEllipsis />
                )}
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                onClick={() => onPageChange(currentPage + 1)}
                className={currentPage >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
};