
import React from 'react';
import type { OnlineCourse } from '~/types/university';
import { Youtube } from 'lucide-react';
import BilibiliIcon from '~/app/_components/icons/BilibiliIcon';
import Link from 'next/link';

interface Props {
  courses: OnlineCourse[];
}

const CourseIcons = {
  course_youtube: <Youtube className="w-5 h-5 text-red-600 flex-shrink-0" />,
  course_163: <BilibiliIcon className="w-5 h-5 text-blue-500 flex-shrink-0" />,
  course_chinaooc: <BilibiliIcon className="w-5 h-5 text-blue-500 flex-shrink-0" />,
};


const OnlineCourses: React.FC<Props> = ({ courses }) => {
  return (
    <div className="flex gap-6 overflow-x-auto pb-4">
      {courses.map((course) => (
        // 使用 course.courseUrl 或一个唯一的 ID 作为 key，比 index 更好
        <Link
          key={course.courseUrl}
          href={course.courseUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {/* --- 卡片容器 --- */}
          <div className="flex-shrink-0 w-80 group">
            {/* --- 图片和标题的容器 ---
              1. relative: 设为相对定位，作为内部 absolute 元素的定位父级。
              2. aspect-video: 保持 16:9 的宽高比。
              3. overflow-hidden & rounded-lg: 保持圆角和内容裁剪。
              4. group: 用于实现 hover 效果 (可选)。
            */}
            <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
              <img
                width="100%"
                height="100%"
                src={course.imageUrl}
                alt={course.title} // 使用 alt 代替 title，对 SEO 和可访问性更好
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {/* --- 覆盖层 ---
                1. absolute inset-0: 绝对定位，并铺满整个父容器。
                2. bg-gradient-to-t from-black/60 to-transparent: 从下到上、从 60% 透明度的黑色到完全透明的渐变，增强文字可读性。
                3. flex flex-col justify-end: 使用 flex 布局将内容推到底部。
                4. p-3: 增加内边距。
              */}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 to-transparent p-3">
                {/* --- 标题和图标容器 --- */}
                <div className="flex items-center gap-2">
                  {CourseIcons[course.source]}
                  {/* --- 标题文字 ---
                    1. text-white: 设置文字为白色。
                    2. font-semibold: 字体加粗。
                    3. truncate: 当文字超过一行时，在末尾显示 ...
                  */}
                  <p className="text-sm font-semibold text-white truncate"
                    dangerouslySetInnerHTML={{ __html: course.title }}>
                    {/* {course.title} */}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};


export default OnlineCourses;
