import { api } from "~/trpc/server";
import { Suspense, useState, useEffect } from "react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { Slider } from "~/components/ui/slider";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "~/components/ui/accordion";
import { Card } from "~/components/ui/card";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "~/components/ui/pagination";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, Check } from "lucide-react";
import { Skeleton } from "~/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";

const UniversityCard = ({ university, rank }: { university: UniversityModel; rank: number }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    whileHover={{ scale: 1.02, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
    transition={{ duration: 0.2 }}
    className="h-full"
  >
    <Card className="p-4 h-full hover:bg-muted/50 transition-colors">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          {rank}
        </div>
        <div>
          <h3 className="font-semibold">{university.title}</h3>
          <p className="text-sm text-muted-foreground">{university.region}</p>
          <div className="mt-2 flex items-center">
            <span className="text-sm font-medium">Score: </span>
            <span className="ml-1 text-primary font-bold">{university.global_score?.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Card>
  </motion.div>
);

const RankList = ({ 
  universities, 
  loading,
  weights
}: { 
  universities: UniversityModel[];
  loading: boolean;
  weights: number[];
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      <AnimatePresence mode="wait">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))
        ) : (
          universities.map((university, index) => (
            <UniversityCard 
              key={university.id} 
              university={university} 
              rank={index + 1} 
            />
          ))
        )}
      </AnimatePresence>
    </div>
  );
};

const RankPage = ({ searchParams }: {
  searchParams: {
    page?: string;
    limit?: string;
  };
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [weights, setWeights] = useState([1, 1, 1, 1, 1]);
  const [showSuccess, setShowSuccess] = useState(false);

  const page = searchParams.page ? parseInt(searchParams.page) : 1;
  const limit = searchParams.limit ? parseInt(searchParams.limit) : 10;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, [debouncedSearch, weights, page]);

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  const handleWeightChange = (index: number, value: number[]) => {
    const newWeights = [...weights];
    newWeights[index] = value[0];
    setWeights(newWeights);
    setShowSuccess(true);
  };

  return (
    <div className="container py-8 space-y-6">
      {/* 搜索区域 */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4">
        <div className="relative">
          <Input
            placeholder="搜索大学..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
          )}
        </div>
      </div>

      {/* 参数调节区 */}
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="filters">
          <AccordionTrigger>权重调节</AccordionTrigger>
          <AccordionContent>
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
              className="space-y-4 pt-2"
            >
              {["学术声誉", "师生比例", "研究影响力", "国际化程度", "就业率"].map((label, index) => (
                <div key={label} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{label}</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-sm text-muted-foreground">{weights[index].toFixed(1)}</span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>调整{label}权重 (0-2)</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Slider
                    value={[weights[index]]}
                    onValueChange={(value) => handleWeightChange(index, value)}
                    min={0}
                    max={2}
                    step={0.1}
                  />
                </div>
              ))}
              {showSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center text-sm text-green-500"
                >
                  <Check className="h-4 w-4 mr-1" />
                  权重已更新
                </motion.div>
              )}
            </motion.div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* 排名列表 */}
      <Suspense fallback={<div className="text-center py-8">加载中...</div>}>
        <RankList 
          universities={[]} // 替换为实际数据
          loading={loading}
          weights={weights}
        />
      </Suspense>

      {/* 分页 */}
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious 
              href={`/rank?page=${Math.max(1, page - 1)}`}
              isDisabled={page <= 1}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">{page}</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext 
              href={`/rank?page=${page + 1}`}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};

export default RankPage;