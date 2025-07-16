import React, { useState, useMemo, useRef, useEffect, type JSX, type FC, useCallback } from 'react';
// FIX: Using a different CDN (esm.sh) which has better compatibility with various runtimes.
import {
    useReactTable,
    getCoreRowModel,
    getFilteredRowModel,
    flexRender,
    type CellContext,
    type ColumnDef,
    type ColumnFilter,
} from '@tanstack/react-table'
// 引入虚拟滚动库
import { useVirtualizer } from '@tanstack/react-virtual';
import { Check, ChevronsUpDown } from 'lucide-react';
import type { ProvenceScoreZh } from '~/types/university';
import { cn } from '~/lib/utils';

// 定义原始数据行的结构，所有字段都是可选的
interface RawDataItem {
    min?: string;
    diff?: number;
    year?: string;
    batch?: string;
    proscore?: string;
    school_id?: string;
    zslx_name?: string;
    min_section?: string;
    province_id?: string;
    local_batch_name?: string;
    local_province_name?: string;
    local_type_name?: string;
    max?: string;
    num?: string;
    sg_info?: string;
    [key: string]: any; // 允许其他未知属性
}

// 定义列的显示配置
type ColumnDisplayConfig = {
    [key: string]: { // Use string index signature to allow any key
        header: string;
        cell?: (info: CellContext<RawDataItem, unknown>) => JSX.Element | string | null;
    };
};

// 定义组件的 Props
interface AdvancedDataTableProps {
    data: RawDataItem[];
    filterKeys: (keyof RawDataItem)[];
    initialColumnConfig?: ColumnDisplayConfig;
    defaultFilters?: { [key: string]: string }; // ✨ 新增：用于设置默认筛选值
    hiddenColumns?: (keyof RawDataItem)[]; // ✨ 新增：用于隐藏指定列
}

interface SelectProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
}

interface GridSelectProps extends SelectProps {
    placeholder?: string;
}


// --- UI 组件 (shadcn/ui 风格) ---
const Card: FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => <div className={`bg-white border-1 border-gray-200 rounded-xl shadow-sm flex flex-col ${className}`}>{children}</div>;

const Select: FC<SelectProps> = ({ label, value, onChange, options }) => (
    <div className='flex items-center'>
        {/* <label className="whitespace-nowrap text-xs font-medium text-gray-600 mb-1 text mr-1">{label}:</label> */}
        <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className="sm:text-xs block w-full px-3 py-1 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 "
        >
            {options.map(option => (
                <option key={option} value={option}>{option}</option>
            ))}
        </select>
    </div>
);

const GridSelect: FC<GridSelectProps> = ({ label, value, onChange, options, placeholder = "请选择..." }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [ref]);

    return (
        <div className="relative" ref={ref}>
            <div className='flex items-center'>
                {/* <label className="whitespace-nowrap text-xs font-medium text-gray-600 mr-1">{label}:</label> */}
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="w-full flex justify-between items-center px-3 py-1 bg-white border border-gray-300 rounded-md shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    <span className="text-xs truncate">{value || placeholder}</span>
                    <ChevronsUpDown className="h-4 w-4 opacity-50" />
                </button>
            </div>
            {open && (
                <div className="absolute z-20 mt-1 w-full md:w-[560px] bg-white border border-gray-200 rounded-md shadow-lg p-2">
                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                        {options.map(option => (
                            <button
                                key={option}
                                onClick={() => {
                                    onChange(option);
                                    setOpen(false);
                                }}
                                className={`w-full text-center px-2 py-1.5 text-sm rounded-md transition-colors ${value === option
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-gray-100 hover:bg-indigo-100'
                                    }`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};


// --- 核心：可复用的数据驱动表格组件 ---
function AdvancedDataTable({ data, filterKeys, initialColumnConfig = {}, defaultFilters = {}, hiddenColumns = [], }: AdvancedDataTableProps) {

    const [columnFilters, setColumnFilters] = useState<ColumnFilter[]>(() => {
        const initialFilters: ColumnFilter[] = [];
        let currentData = data;

        for (const key of filterKeys) {
            const keyAsString = key as string;
            // Get options based on already filtered data
            const uniqueValues = [...new Set(currentData.map(item => item[key]).filter(Boolean))];
            if (uniqueValues.length === 0) continue; // No options for this filter, so skip
            uniqueValues.sort((a, b) => String(b).localeCompare(String(a)));

            // Determine the value for this filter
            let valueToSet = defaultFilters[keyAsString];
            if (!valueToSet || !uniqueValues.includes(valueToSet)) {
                valueToSet = uniqueValues[0]; // Fallback to the first available option
            }

            if (valueToSet) {
                initialFilters.push({ id: keyAsString, value: valueToSet });
                // Filter the data for the next iteration
                currentData = currentData.filter(item => item[key] === valueToSet);
            }
        }
        return initialFilters;
    });

    // ✨ 2. 创建一个 memoized 的 key-value 形式的当前筛选器，方便使用
    const activeFilters = useMemo(() => {
        return columnFilters.reduce((acc, filter) => {
            acc[filter.id] = filter.value;
            return acc;
        }, {} as { [key: string]: any });
    }, [columnFilters]);


    // ✨ 3. 实现级联筛选选项的生成
    const filterOptions = useMemo(() => {
        const options: { [key: string]: string[] } = {};
        let filteredData = data;

        for (const key of filterKeys) {
            const keyAsString = key as string;
            // 当前 key 的选项总是基于【之前】所有筛选器的结果
            const uniqueValues = [...new Set(filteredData.map(item => item[key]).filter(Boolean))];
            uniqueValues.sort((a, b) => String(b).localeCompare(String(a)));
            options[keyAsString] = uniqueValues;

            // 更新 filteredData，为【下一个】循环做准备
            const activeFilterValue = activeFilters[keyAsString];
            if (activeFilterValue) {
                filteredData = filteredData.filter(item => item[key] === activeFilterValue);
            }
        }
        return options;
    }, [data, filterKeys, activeFilters]);

    const columns = useMemo<ColumnDef<RawDataItem>[]>(() => {

        if (!initialColumnConfig) return [];

        // 使用 initialColumnConfig 的键顺序来定义列
        const orderedColumnKeys = Object.keys(initialColumnConfig) as (keyof RawDataItem)[];

        return orderedColumnKeys.map(key => ({
            accessorKey: key,
            header: initialColumnConfig[key]?.header || (key as string),
            cell: initialColumnConfig[key]?.cell || (info => info.getValue() as string),
        }));
    }, [initialColumnConfig]);

    const table = useReactTable({
        data,
        columns,
        state: {
            columnFilters,
        },
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
    });

    const visibleColumns = useMemo(() => {
        const visible = new Set<string>();
        table.getFilteredRowModel().rows.forEach(row => {
            Object.entries(row.original).forEach(([key, value]) => {
                if (value !== null && value !== undefined && value !== '-' && value !== '') {
                    visible.add(key);
                }
            });
        });
        filterKeys.forEach(key => visible.add(key as string));
        hiddenColumns.forEach(hiddenKey => {
            visible.delete(hiddenKey as string);
        });

        return visible;
    }, [columnFilters, table.getFilteredRowModel().rows, filterKeys, hiddenColumns]);

    const handleFilterChange = (key: string, value: string) => {
        // 如果值为空，则不进行任何操作或根据业务需求进行处理
        if (!value) {
            // 可以选择重置所有或仅清除当前及其后续的筛选器
            return;
        }

        const filterIndex = filterKeys.findIndex(fk => fk === key);
        if (filterIndex === -1) return;

        // 1. 保留当前筛选器之前的所有筛选器，并添加当前已更改的筛选器
        const newFilters: ColumnFilter[] = [
            ...columnFilters.slice(0, filterIndex),
            { id: key, value: value }
        ];

        // 2. 基于更新后的筛选器链条，计算出用于后续筛选的数据源
        let subsequentData = data.filter(item => {
            return newFilters.every(filter => {
                // 确保 item[filter.id] 的值与 filter.value 匹配
                return String(item[filter.id]) === String(filter.value);
            });
        });

        // 3. 从当前筛选器的下一个开始，重置并计算后续所有筛选器
        for (let i = filterIndex + 1; i < filterKeys.length; i++) {
            const subsequentKey = filterKeys[i] as string;

            // 基于已过滤的数据，为后续筛选器生成新选项
            const subsequentOptions = [...new Set(subsequentData.map(item => item[subsequentKey]).filter(Boolean))];
            subsequentOptions.sort((a, b) => String(b).localeCompare(String(a))); // 建议使用 localeCompare 进行通用排序

            // 如果有可用选项，则设置第一个为默认值
            if (subsequentOptions.length > 0) {
                const firstOption = subsequentOptions[0];
                newFilters.push({ id: subsequentKey, value: firstOption });

                // 进一步过滤数据，为下一个筛选器做准备
                subsequentData = subsequentData.filter(item => String(item[subsequentKey]) === String(firstOption));
            } else {
                // 如果后续筛选器没有可用选项，则停止继续添加
                break;
            }
        }

        // 4. 使用完整构建的筛选器数组更新状态
        setColumnFilters(newFilters);
    };

    const tableContainerRef = useRef<HTMLDivElement>(null);
    const { rows } = table.getFilteredRowModel();

    const rowVirtualizer = useVirtualizer({
        count: rows.length,
        getScrollElement: () => tableContainerRef.current,
        estimateSize: () => 45,
        overscan: 10,
    });

    const virtualRows = rowVirtualizer.getVirtualItems();
    const totalSize = rowVirtualizer.getTotalSize();

    const paddingTop = virtualRows.length > 0 ? virtualRows[0]?.start || 0 : 0;
    const paddingBottom = virtualRows.length > 0 ? totalSize - (virtualRows[virtualRows.length - 1]?.end || 0) : 0;

    return (
        <Card className='h-full'>
            <div className="p-2 border-b border-gray-200 bg-gray-50 flex-shrink-0">
                <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-2">
                    {filterKeys.map(key => {
                        const keyAsString = key as string;
                        const options = filterOptions[keyAsString] || [];
                        const currentValue = (activeFilters[keyAsString] as string) || '';

                        if (options.length > 10) {
                            return (
                                <GridSelect
                                    key={keyAsString}
                                    label={initialColumnConfig[keyAsString]?.header || keyAsString}
                                    value={currentValue}
                                    onChange={value => handleFilterChange(keyAsString, value)}
                                    options={options}
                                    placeholder={`选择${initialColumnConfig[keyAsString]?.header || keyAsString}`}
                                />
                            );
                        }

                        return (
                            <Select
                                key={keyAsString}
                                label={initialColumnConfig[keyAsString]?.header || keyAsString}
                                value={currentValue}
                                onChange={value => handleFilterChange(keyAsString, value)}
                                options={options}
                            />
                        );
                    })}
                </div>
            </div>

            <div ref={tableContainerRef} className="overflow-auto flex-grow">
                <table className="min-w-full text-xs" style={{ width: '100%' }}>
                    <thead className="bg-gray-100 sticky top-0 z-10">
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers
                                    .filter(header => visibleColumns.has(header.id))
                                    .map(header => (
                                        <th key={header.id} className="px-2 py-2 text-left font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                        </th>
                                    ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {paddingTop > 0 && (
                            <tr>
                                <td style={{ height: `${paddingTop}px` }} />
                            </tr>
                        )}
                        {virtualRows.map(virtualRow => {
                            const row = rows[virtualRow.index];
                            if (!row) return null;
                            return (
                                <tr key={row.id} className="hover:bg-gray-50">
                                    {row.getVisibleCells()
                                        .filter(cell => visibleColumns.has(cell.column.id))
                                        .map(cell => (
                                            <td key={cell.id} className="px-2 py-3 whitespace-nowrap text-gray-700">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                </tr>
                            );
                        })}
                        {paddingBottom > 0 && (
                            <tr>
                                <td style={{ height: `${paddingBottom}px` }} />
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}

export default function App({ data, className = '' }: { data: ProvenceScoreZh[]; className?: string }) {


    const [province, setProvince] = useState("北京");

    const [loading, setLoading] = useState(true);
    const fetchProvince = useCallback(async () => {
        try {
            const response = await fetch(
                'https://restapi.amap.com/v3/ip?output=json&key=0213a0665884e03b0193c364b551f588'
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // 处理API返回的省份数据
            if (data.status === '1' && data.province && data.province.length > 0) {
                setProvince(data.province.slice(0, 2));
                console.log("data.province.slice(0, 2)", data.province.slice(0, 2))
            } else {
                setError(new Error('无法获取省份信息'));
            }
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false)
        }
    }, []);

    // 在组件挂载时执行一次请求
    useEffect(() => {
        fetchProvince();
    }, [fetchProvince]);
    // 定义哪些字段需要成为筛选器
    const filterableFields = ['local_province_name', 'year', 'local_type_name'];

    // (可选) 为特定列提供更友好的显示名称或自定义渲染
    const columnDisplayConfig = {
        local_province_name: { header: '省份', },
        year: { header: '年份' },
        local_type_name: { header: '科类' },
        local_batch_name: { header: '录取批次', },
        min: { header: '最低分' },
        min_section: { header: '最低位次' },
        proscore: { header: '省控线' },
        diff: { header: '批次线差' },
        zslx_name: { header: '招生类型' },
        sg_info: { header: '选课要求' },
        num: { header: '录取人数' },
    };
    // ✨ 定义您想要在表格中隐藏的列
    const hiddenColumns: (keyof RawDataItem)[] = [
        'local_province_name',
        'year',
        'local_type_name',
    ];

    const defaultFilters = {
        local_province_name: province,
        year: '2024',
    };

    if (loading) {
        return <div>加载中...</div>;
    }

    return (

        <AdvancedDataTable
            data={data}
            filterKeys={filterableFields}
            initialColumnConfig={columnDisplayConfig}
            defaultFilters={defaultFilters}
            hiddenColumns={hiddenColumns}
        />

    );
}
function setError(err: unknown) {
    throw new Error('Function not implemented.');
}

